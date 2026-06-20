// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title MockUSDT — ERC-20 test token for local Hardhat testing
/// @notice Mints 1,000,000 tokens (18 decimals) to the deployer on construction.
/// @dev Never deploy on mainnet. Extend OZ ERC20 — no custom logic needed.
contract MockUSDT is ERC20 {
    constructor() ERC20("Mock USDT", "USDT") {
        _mint(msg.sender, 1_000_000 * 10 ** decimals());
    }
}
