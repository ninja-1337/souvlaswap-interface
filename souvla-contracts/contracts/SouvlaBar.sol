// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title Souvla Bar (xSOUVLA)
/// @notice Stake SOUVLA, receive xSOUVLA. Any SOUVLA sent to the bar (e.g. swap fees)
///         raises the xSOUVLA:SOUVLA ratio, so stakers get back more than they put in.
///         Same mechanism as SushiBar, written for Solidity 0.8.
contract SouvlaBar is ERC20 {
    using SafeERC20 for IERC20;

    IERC20 public immutable souvla;

    event Enter(address indexed user, uint256 souvlaIn, uint256 xSouvlaOut);
    event Leave(address indexed user, uint256 xSouvlaIn, uint256 souvlaOut);

    error ZeroAmount();

    constructor(IERC20 _souvla) ERC20("SouvlaBar", "xSOUVLA") {
        souvla = _souvla;
    }

    /// @notice Lock SOUVLA, mint xSOUVLA at the current ratio.
    function enter(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        uint256 totalSouvla = souvla.balanceOf(address(this));
        uint256 totalShares = totalSupply();
        uint256 shares = (totalShares == 0 || totalSouvla == 0) ? amount : (amount * totalShares) / totalSouvla;
        if (shares == 0) revert ZeroAmount();
        _mint(msg.sender, shares);
        souvla.safeTransferFrom(msg.sender, address(this), amount);
        emit Enter(msg.sender, amount, shares);
    }

    /// @notice Burn xSOUVLA, unlock SOUVLA plus accrued rewards.
    function leave(uint256 shares) external {
        if (shares == 0) revert ZeroAmount();
        uint256 what = (shares * souvla.balanceOf(address(this))) / totalSupply();
        _burn(msg.sender, shares);
        souvla.safeTransfer(msg.sender, what);
        emit Leave(msg.sender, shares, what);
    }

    /// @notice SOUVLA you get for 1 xSOUVLA, scaled by 1e18. Lets the UI read the rate on-chain.
    function ratio() external view returns (uint256) {
        uint256 totalShares = totalSupply();
        if (totalShares == 0) return 1e18;
        return (souvla.balanceOf(address(this)) * 1e18) / totalShares;
    }
}
