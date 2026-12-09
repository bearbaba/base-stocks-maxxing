const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");
const { listTokens } = require("../agent/evidence");

const U = (n) => ethers.parseUnits(String(n), 6);
const S = (n) => ethers.parseUnits(String(n), 18);

/**
 * Deploy StockGate stack. On Base Sepolia the mock stock tokens are seeded
 * with live NAV prices from the Coinbase Tokenized Stocks API so the demo
 * venue tracks real tokenized-stock prices.
 */
async function main() {
  const [owner, agent] = await ethers.getSigners();
  const net = await ethers.provider.getNetwork();
  console.log(`Network chainId=${net.chainId} owner=${owner.address} agent=${agent ? agent.address : "(same as owner)"}`);
  const agentAddr = agent ? agent.address : owner.address;

  const usdc = await (await ethers.getContractFactory("MockUSD")).deploy();
  const amm = await (await ethers.getContractFactory("MockStockAMM")).deploy(await usdc.getAddress());
  const gate = await (await ethers.getContractFactory("StockGate")).deploy(
    await usdc.getAddress(),
    await amm.getAddress(),
    3600
  );

  // Seed mock stock tokens from live API NAV prices (top 5 by supply).
  let seeds = [];
  try {
    const tokens = (await listTokens()).filter((t) => t.nav_price != null).slice(0, 5);
    seeds = tokens.map((t) => ({ symbol: t.symbol, name: t.name, nav: t.nav_price, realToken: t.contract_address }));
  } catch (e) {
    console.log("API seed failed, using static seeds:", e.message);
    seeds = [
      { symbol: "AAPLc", name: "Apple Inc. (Coinbase Tokenized Stock)", nav: 250 },
      { symbol: "NVDAc", name: "NVIDIA Corp (Coinbase Tokenized Stock)", nav: 180 },
      { symbol: "TSLAc", name: "Tesla Inc (Coinbase Tokenized Stock)", nav: 362.763 },
    ];
  }

  const stocks = {};
  for (const s of seeds) {
    const tok = await (await ethers.getContractFactory("MockStockToken")).deploy(s.name, s.symbol);
    await amm.setPrice(await tok.getAddress(), U(s.nav.toFixed(6)));
    await tok.mint(await amm.getAddress(), S(100000));
    await gate.setTokenAllowlist(agentAddr, await tok.getAddress(), true);
    stocks[s.symbol] = { mock: await tok.getAddress(), nav: s.nav, realToken: s.realToken || null };
    console.log(`Seeded ${s.symbol} mock=${stocks[s.symbol].mock} nav=$${s.nav}`);
  }

  await gate.setPolicy(agentAddr, U(500), U(800), U(1000), U(300), 200, 3, true);
  await usdc.mint(agentAddr, U(100000));

  const out = {
    chainId: Number(net.chainId),
    owner: owner.address,
    agent: agentAddr,
    usdc: await usdc.getAddress(),
    amm: await amm.getAddress(),
    gate: await gate.getAddress(),
    stocks,
    deployedAt: new Date().toISOString(),
  };
  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${net.chainId}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 2));
  console.log(`Wrote ${file}`);
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
