import { describe, expect, it } from "vitest";
import { Keypair } from "@stellar/stellar-sdk";
import { addressChain, isStakingWallet, walletChainMismatch } from "./wallet-chain";
import { CHAINS, EVM_CHAIN_KEY } from "./network";

const SOL = "7R8GYzEM7tGcKCVgc6Wdi5yQv4TuB1mFke7fh9fbFYjf";
const EVM = "0xDeadBeef0000000000000000000000000000dEaD";
const XLM = Keypair.random().publicKey();
const label = (id: string) => CHAINS.find((c) => c.id === id)!.label;

describe("walletChainMismatch", () => {
  it("passes an address on its own chain", () => {
    expect(walletChainMismatch("solana", SOL)).toBeNull();
    expect(walletChainMismatch(EVM_CHAIN_KEY, EVM)).toBeNull();
    expect(walletChainMismatch("stellar", XLM)).toBeNull();
    expect(walletChainMismatch("solana", `  ${SOL} `)).toBeNull();
  });

  it("names Solana for a Solana address with Ethereum selected (the 29 Oct case)", () => {
    expect(walletChainMismatch(EVM_CHAIN_KEY, SOL)).toBe(`That's a ${label("solana")} address, so pick ${label("solana")} above.`);
  });

  it("names the right chain for every other mix-up", () => {
    expect(walletChainMismatch("solana", EVM)).toContain(label(EVM_CHAIN_KEY));
    expect(walletChainMismatch("stellar", SOL)).toContain(label("solana"));
    expect(walletChainMismatch(EVM_CHAIN_KEY, XLM)).toContain(label("stellar"));
  });

  it("refuses garbage", () => {
    for (const w of ["0x123", "SoLWallet", "GNOTAKEY", "", "0OIl".repeat(11)]) {
      expect(addressChain(w)).toBeNull();
      expect(walletChainMismatch("solana", w)).toMatch(/^That isn't a valid/);
    }
  });
});

describe("isStakingWallet", () => {
  it("catches the staking wallet itself, on its own chain", () => {
    expect(isStakingWallet(XLM, [XLM])).toBe(true);
    expect(isStakingWallet(` ${XLM} `, [XLM])).toBe(true);
  });

  it("catches a cross-chain staker's own EVM or Solana wallet (the one that signs)", () => {
    const account = "C" + "A".repeat(55);
    expect(isStakingWallet(EVM.toLowerCase(), [account, EVM])).toBe(true);
    expect(isStakingWallet(SOL, [account, SOL])).toBe(true);
  });

  it("lets any other wallet through", () => {
    expect(isStakingWallet(SOL, [XLM, EVM])).toBe(false);
    expect(isStakingWallet(SOL.toLowerCase(), [SOL])).toBe(false); // Solana case is part of the address
    expect(isStakingWallet(XLM, [null, undefined, ""])).toBe(false);
  });
});
