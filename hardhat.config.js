require("@nomicfoundation/hardhat-ethers");
require("@nomicfoundation/hardhat-chai-matchers");
const fs = require("fs");
const os = require("os");
const path = require("path");

/**
 * Base Sepolia deployer/agent keys (testnet only).
 *
 * Keys are read at runtime from local testnet key files (never committed):
 *   BASE_OWNER_KEY_FILE  (default ~/.local/share/open-math/muse-agent.key)
 *   BASE_AGENT_KEY_FILE  (default ~/.local/share/open-math/muse-agent2.key)
 * or directly from BASE_OWNER_KEY / BASE_AGENT_KEY env vars.
 * These are Muse's own testnet wallets — never Pham's keys, never mainnet.
 */
function readKey(envVar, fileEnvVar, defaultFile) {
  if (process.env[envVar]) return process.env[envVar];
  const file = process.env[fileEnvVar] || path.join(os.homedir(), defaultFile);
  try {
    const raw = fs.readFileSync(file, "utf8").trim();
    return raw.startsWith("0x") ? raw : `0x${raw}`;
  } catch {
    return undefined;
  }
}

const ownerKey = readKey("BASE_OWNER_KEY", "BASE_OWNER_KEY_FILE", ".local/share/open-math/muse-agent.key");
const agentKey = readKey("BASE_AGENT_KEY", "BASE_AGENT_KEY_FILE", ".local/share/open-math/muse-agent2.key");
const sepoliaAccounts = [ownerKey, agentKey].filter(Boolean);

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.26",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      viaIR: true,
      evmVersion: "cancun",
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    baseSepolia: {
      url: process.env.BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org",
      chainId: 84532,
      accounts: sepoliaAccounts,
    },
  },
  mocha: { timeout: 120000 },
};
