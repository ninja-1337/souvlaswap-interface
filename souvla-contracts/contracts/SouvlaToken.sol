// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title SOUVLA
/// @notice SouvlaSwap governance token. The owner can mint, mirroring SushiToken,
///         which is minted by the MasterChef that owns it.
contract SouvlaToken is ERC20, Ownable {
    constructor(address initialOwner) ERC20("SouvlaToken", "SOUVLA") Ownable(initialOwner) {}

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
