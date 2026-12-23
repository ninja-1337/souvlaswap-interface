import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ethers, network } from "hardhat";

/**
 * Deploys SOUVLA and the Souvla Bar, then seeds the bar so the xSOUVLA rate is above 1:
 *   - mints INITIAL_SUPPLY SOUVLA to the deployer
 *   - stakes SEED_STAKE SOUVLA in the bar
 *   - sends SEED_REWARD SOUVLA to the bar as simulated fees
 * Writes the addresses to deployments/<network>.json.
 */
const INITIAL_SUPPLY = ethers.parseEther(process.env.INITIAL_SUPPLY ?? "1000000");
const SEED_STAKE = ethers.parseEther(process.env.SEED_STAKE ?? "1000");
const SEED_REWARD = ethers.parseEther(process.env.SEED_REWARD ?? "250");

async function main() {
  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer account. Set PRIVATE_KEY in souvla-contracts/.env");
  const { chainId } = await ethers.provider.getNetwork();
  console.log(`Network: ${network.name} (${chainId})`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Balance: ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} ETH`);

  const souvla = await ethers.deployContract("SouvlaToken", [deployer.address]);
  await souvla.waitForDeployment();
  const souvlaAddress = await souvla.getAddress();
  console.log(`SOUVLA:      ${souvlaAddress}`);

  const bar = await ethers.deployContract("SouvlaBar", [souvlaAddress]);
  await bar.waitForDeployment();
  const barAddress = await bar.getAddress();
  console.log(`Souvla Bar:  ${barAddress}`);

  await (await souvla.mint(deployer.address, INITIAL_SUPPLY)).wait();
  await (await souvla.approve(barAddress, SEED_STAKE)).wait();
  await (await bar.enter(SEED_STAKE)).wait();
  await (await souvla.transfer(barAddress, SEED_REWARD)).wait();
  console.log(`Seeded. 1 xSOUVLA = ${ethers.formatEther(await bar.ratio())} SOUVLA`);

  const out = {
    network: network.name,
    chainId: Number(chainId),
    souvla: souvlaAddress,
    bar: barAddress,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
  };
  const file = join(__dirname, "..", "deployments", `${network.name}.json`);
  writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
  console.log(`Saved ${file}`);
  console.log("\nNext: put these two addresses in src/config/souvla.ts (SOUVLA_SEPOLIA, SOUVLA_BAR_SEPOLIA).");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
