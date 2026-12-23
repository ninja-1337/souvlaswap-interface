import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

const e = (n: string) => ethers.parseEther(n);

describe("SouvlaBar", () => {
  async function deploy() {
    const [owner, alice, bob] = await ethers.getSigners();
    const souvla = await ethers.deployContract("SouvlaToken", [owner.address]);
    const bar = await ethers.deployContract("SouvlaBar", [await souvla.getAddress()]);
    for (const u of [alice, bob]) {
      await souvla.mint(u.address, e("1000"));
      await souvla.connect(u).approve(await bar.getAddress(), ethers.MaxUint256);
    }
    return { owner, alice, bob, souvla, bar };
  }

  it("has the right names", async () => {
    const { souvla, bar } = await loadFixture(deploy);
    expect(await souvla.symbol()).to.equal("SOUVLA");
    expect(await bar.symbol()).to.equal("xSOUVLA");
  });

  it("only lets the owner mint SOUVLA", async () => {
    const { souvla, alice } = await loadFixture(deploy);
    await expect(souvla.connect(alice).mint(alice.address, 1)).to.be.revertedWithCustomError(
      souvla,
      "OwnableUnauthorizedAccount"
    );
  });

  it("starts at a 1:1 ratio", async () => {
    const { bar, alice } = await loadFixture(deploy);
    expect(await bar.ratio()).to.equal(e("1"));
    await expect(bar.connect(alice).enter(e("100")))
      .to.emit(bar, "Enter")
      .withArgs(alice.address, e("100"), e("100"));
    expect(await bar.balanceOf(alice.address)).to.equal(e("100"));
    expect(await bar.ratio()).to.equal(e("1"));
  });

  it("raises the ratio when SOUVLA is sent to the bar, and pays it out on leave", async () => {
    const { bar, souvla, owner, alice, bob } = await loadFixture(deploy);
    await bar.connect(alice).enter(e("100"));
    await souvla.mint(owner.address, e("50"));
    await souvla.transfer(await bar.getAddress(), e("50")); // simulated fees
    expect(await bar.ratio()).to.equal(e("1.5"));

    await bar.connect(bob).enter(e("150")); // gets 100 xSOUVLA at 1.5
    expect(await bar.balanceOf(bob.address)).to.equal(e("100"));

    await expect(bar.connect(alice).leave(e("100"))).to.changeTokenBalances(
      souvla,
      [alice, bar],
      [e("150"), e("-150")]
    );
    expect(await bar.ratio()).to.equal(e("1.5"));
  });

  it("rejects zero amounts", async () => {
    const { bar, alice } = await loadFixture(deploy);
    await expect(bar.connect(alice).enter(0)).to.be.revertedWithCustomError(bar, "ZeroAmount");
    await expect(bar.connect(alice).leave(0)).to.be.revertedWithCustomError(bar, "ZeroAmount");
  });

  it("does not let you leave with more xSOUVLA than you hold", async () => {
    const { bar, alice, bob } = await loadFixture(deploy);
    await bar.connect(alice).enter(e("100"));
    await expect(bar.connect(bob).leave(e("1"))).to.be.revertedWithCustomError(bar, "ERC20InsufficientBalance");
  });
});
