// Base Sepolia deployment 2026-12-09 (see deployments/84532.json).
window.STOCKGATE_CONFIG = {
  rpc: "https://sepolia.base.org",
  logsRpc: "https://base-sepolia-rpc.publicnode.com", // eth_getLogs range: sepolia.base.org caps at 200 blocks; publicnode allows 50k
  chainId: 84532,
  gate: "0xD982083ea3ae470DEF884f74DcccAFd48Be39497",
  deployBlock: 69303919,
  agent: "0xFC9eD9C21195177759Ff17cf8B89E16C8599401b",
  stocks: {
    ANTc: { mock: "0xC84d80fC13C5E6c317575540C0EAb4c21Cc7887e", nav: 115.345 },
    CRCLc: { mock: "0x24Dace104623CDf0B47E5b0394047048deF1F94E", nav: 46.30307719 },
    TSLAc: { mock: "0x49D9baE909ef9de0Da3767f8A8463f9e60E0F69B", nav: 361.815 },
    GOOGLc: { mock: "0xF348B7a08249FF48d31bDA4b9447C9A50a130aA0", nav: 283.82699611 },
    SNDKc: { mock: "0x0F165999B3c6b6D6C88E1A44F5786D0e0Dc16b2D", nav: 707.9925156 }
  }
};
