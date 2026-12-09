// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title MockStockToken — testnet stand-in for a Coinbase B20 tokenized stock
/// @notice Minimal ERC-20 (18 decimals) mirroring the B20 surface the gate
///         cares about: symbol/name/decimals plus an ERC-8056-style
///         uiMultiplier so demo math matches the real tokens. Testnet only;
///         the real B20 tokens live on Base mainnet and are read through the
///         Coinbase Tokenized Stocks API as price evidence.
contract MockStockToken {
    string public name;
    string public symbol;
    uint8 public constant decimals = 18;
    uint256 public totalSupply;
    uint256 public uiMultiplierWad = 1e18; // ERC-8056 style, 1.0 = no adjustment

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor(string memory name_, string memory symbol_) {
        name = name_;
        symbol = symbol_;
    }

    function mint(address to, uint256 amount) external {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }

    function setMultiplier(uint256 wad) external {
        uiMultiplierWad = wad;
    }

    function uiMultiplier() external view returns (uint256) {
        return uiMultiplierWad;
    }

    function balanceOfUI(address account) external view returns (uint256) {
        return (balanceOf[account] * uiMultiplierWad) / 1e18;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _move(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 a = allowance[from][msg.sender];
        require(a >= amount, "allowance");
        if (a != type(uint256).max) allowance[from][msg.sender] = a - amount;
        _move(from, to, amount);
        return true;
    }

    function _move(address from, address to, uint256 amount) internal {
        require(balanceOf[from] >= amount, "balance");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }
}
