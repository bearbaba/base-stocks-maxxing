// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./interfaces/IERC20.sol";

/// @title MockStockAMM — testnet execution venue for StockGate demos
/// @notice Constant-price venue: the owner sets a USDC-per-share price per
///         stock token (seeded from the live Coinbase Tokenized Stocks API
///         NAV at demo time). `quote` and `buy` share one price source so
///         the gate's deviation check is meaningful: if the venue price is
///         moved away from the agent's evidence reference price, the gate
///         BLOCKs with PRICE_DEVIATION instead of filling at a bad price.
contract MockStockAMM {
    IERC20 public immutable usdc;
    address public owner;
    mapping(address => uint256) public price; // USDC (6dp) per share

    event PriceSet(address indexed token, uint256 price);
    event Bought(address indexed token, address indexed to, uint256 usdcIn, uint256 out);

    error NotOwner();
    error NoPrice();
    error Slippage();
    error TransferFailed();

    constructor(address usdc_) {
        usdc = IERC20(usdc_);
        owner = msg.sender;
    }

    function setPrice(address token, uint256 price_) external {
        if (msg.sender != owner) revert NotOwner();
        price[token] = price_;
        emit PriceSet(token, price_);
    }

    /// @notice Shares out (18dp) for `usdcIn` (6dp): out = usdcIn * 1e18 / price.
    function quote(address token, uint256 usdcIn) public view returns (uint256) {
        uint256 p = price[token];
        if (p == 0) return 0;
        return (usdcIn * 1e18) / p;
    }

    function buy(address token, uint256 usdcIn, uint256 minOut, address to) external returns (uint256 out) {
        if (price[token] == 0) revert NoPrice();
        out = quote(token, usdcIn);
        if (out < minOut) revert Slippage();
        if (!usdc.transferFrom(msg.sender, address(this), usdcIn)) revert TransferFailed();
        if (!IERC20(token).transfer(to, out)) revert TransferFailed();
        emit Bought(token, to, usdcIn, out);
    }
}
