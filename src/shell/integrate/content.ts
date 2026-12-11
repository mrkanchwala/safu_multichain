// Copy for the "Integrate SAFU" page (#integrate). Only statements we are sure of: every step and
// every technical item carries a status. Rule values come from hq/site.toml [integrate].
// Copy source: research-ops outputs/2026-12-05_content-safu-integrate-page.md.
import { LINKS } from "../lib/links";
import { SITE } from "../lib/site";

export const RULES = SITE.integrate;

/** Where covered wallets can live (the staking pools themselves are listed in Technical details). */
export const COVERED_CHAINS = "Stellar, Solana or Ethereum";

export type Status = "live" | "testnet" | "audit";

/** Labels in the technical flow: these say whether the contract call works, not the in-app screens. */
export const CONTRACT_LABEL: Record<Status, string> = {
  live: "Contract: live",
  testnet: "Testnet demo",
  audit: "Contract: after audit",
};

export const STATUS: Record<Status, { label: string; d: string }> = {
  live: { label: "Live", d: "Works today on safustaking.com." },
  testnet: { label: "Testnet demo", d: "Try it on Stellar testnet today; on mainnet with the new pool." },
  audit: { label: "After audit", d: "Arrives with the new pool." },
};

/** The four steps, in order. App-type steps and the mockup screens both follow this list. */
export const STEPS = ["Stake", "Cover", "Claim", "Payout"] as const;
export type StepName = (typeof STEPS)[number];

export type Step = { name: StepName; status: Status; d: string };
export type AppType = { id: string; label: string; note?: string; steps: Step[] };

export const APP_TYPES: AppType[] = [
  {
    id: "wallet",
    label: "Wallet app",
    note: "Ask users to stake from a fresh account in your app, kept apart from the accounts they cover.",
    steps: [
      { name: "Stake", status: "testnet", d: "The user taps Protect and stakes from a fresh account on your usual confirm screen." },
      { name: "Cover", status: "live", d: "They add the accounts and outside wallets where they keep larger amounts, each with a send to itself." },
      { name: "Claim", status: "live", d: "They tap “Crypto stolen?” and confirm the theft transaction, which SAFU then checks." },
      { name: "Payout", status: "live", d: "They approve and collect into the staking account." },
    ],
  },
  {
    id: "payments",
    label: "Payment or cash-out app",
    steps: [
      { name: "Stake", status: "testnet", d: "The user's wallet in your app stakes with one tap." },
      { name: "Cover", status: "live", d: "They add the wallets where they keep crypto outside your app, each with a send to itself." },
      { name: "Claim", status: "live", d: "They tap “Crypto stolen?” and confirm the theft transaction." },
      { name: "Payout", status: "live", d: "The money lands in your app, ready to spend or cash out." },
    ],
  },
  {
    id: "defi",
    label: "Swap, lending or bridge app",
    steps: [
      { name: "Stake", status: "testnet", d: "After a swap or a deposit, the user adds protection, signed by the wallet connected to your app." },
      { name: "Cover", status: "live", d: `Up to ${RULES.max_covered} wallets where they keep larger amounts, each with a send to itself.` },
      { name: "Claim", status: "live", d: "They tap “Crypto stolen?” in your app and confirm the theft transaction." },
      { name: "Payout", status: "live", d: "They approve and collect with the staking wallet." },
    ],
  },
  {
    id: "community",
    label: "Token project or community",
    steps: [
      { name: "Stake", status: "live", d: "You send USDC to your members and each one stakes in a few taps, or your project backs the pool directly." },
      { name: "Cover", status: "live", d: "Each member covers their own wallets." },
      { name: "Claim", status: "live", d: "Each member files their own claim." },
      { name: "Payout", status: "live", d: "Each member approves and collects their own payout." },
    ],
  },
];

/** At-a-glance facts shown above the technical flow. */
export const SPECS: { k: string; v: string; status: Status }[] = [
  { k: "Contracts", v: "Soroban on Stellar", status: "live" },
  { k: "Solana pool", v: "Opens after the audit", status: "audit" },
  { k: "Stake asset", v: "USDC", status: "live" },
  { k: "Covered wallets", v: `Up to ${RULES.max_covered} on ${COVERED_CHAINS}`, status: "live" },
  { k: "Custody", v: "None: your app signs every transaction", status: "live" },
];

/** One step of the technical flow: who signs, the calls (shown as code) and the rules. */
export type FlowStep = { name: string; status: Status; signer: string; code: string; notes: string[] };

export const FLOW: FlowStep[] = [
  {
    name: "Stake",
    status: "live",
    signer: "The staking wallet in your app",
    code: `// Soroban: protection pool
pool.stake(
  staker,       // the user's staking wallet
  amount,       // USDC
  beneficiary,  // where payouts are sent
)`,
    notes: ["One stake per wallet.", `One stake covers up to ${RULES.max_covered} wallets.`],
  },
  {
    name: "Cover",
    status: "live",
    signer: "The staking wallet signs the request; the covered wallet sends to itself",
    code: `POST /covered-wallets
{ staker, chain, wallet, timestamp, signature }
// returns the exact amount to send

// the user sends that amount, wallet to itself
POST /covered-wallets/confirm
// SAFU writes it on-chain: registry.register(...)`,
    notes: [
      `The send uses the chain's own coin (XLM, SOL or ETH) and must land within ${RULES.proof_window}.`,
      `A wallet is covered from ${RULES.cover_after} after it is added.`,
    ],
  },
  {
    name: "Claim",
    status: "live",
    signer: "The staking wallet signs the request; SAFU files on-chain",
    code: `POST /claim/check   // ask first, nothing is filed
{ staker, entries: [{ chain, tx_hash }], timestamp, signature }

POST /claim
{ staker, chain, tx_hash, timestamp, signature }
// SAFU checks it, then files: pool.submit_claim(...)`,
    notes: [
      `Up to ${RULES.max_claim_txs} theft transactions per claim, filed within ${RULES.claim_within}.`,
      "SAFU matches the transaction to the user's covered wallet itself.",
    ],
  },
  {
    name: "Payout",
    status: "live",
    signer: "The staking wallet",
    code: `pool.approve_claim(claim_id)
// once the stake is ${RULES.time_gate} old

pool.claim_stream(claim_id, beneficiary)
// call again as more becomes available`,
    notes: [`A wait of ${RULES.cooldown}, then the payout becomes available bit by bit over ${RULES.vesting}.`],
  },
  {
    name: "Status",
    status: "live",
    signer: "No signature: read-only",
    code: `pool.get_stake(wallet)
pool.get_claim(claim_id)
registry.is_covered(...)`,
    notes: ["Show cover and claim status on each wallet in your app."],
  },
];

/** The three ways to build it. Links go to the testnet sandbox and the API reference (hq/site.toml [links]). */
/** A card's action: a link out (href) or a jump to a section of this page (section id). */
export type BuildAction = { label: string; href?: string; section?: string };
export type BuildOption = { t: string; status: Status; fit: string; d: string; actions: BuildAction[] };

/** The three ways to build it. The first action is the card's button, the second a plain link.
 *  Links go to the testnet sandbox, its API reference and the SDK tarballs (hq/site.toml [links]). */
export const OPTIONS: BuildOption[] = [
  {
    t: "Drop-in widget",
    status: "testnet",
    fit: "Fastest: no screens to build",
    d: "Put the SAFU widget on a Protect screen. It shows the four steps in your colours and hands each transaction to your app to sign.",
    actions: [
      { label: "Try the widget", href: LINKS.sandboxWeb },
      { label: "Download", href: LINKS.sdkWidget },
    ],
  },
  {
    t: "Your own screens",
    status: "testnet",
    fit: "Your design, SAFU's checks",
    d: "Build the screens with SAFU's open SDK and API, no approval needed. The SDK checks every transaction before your app signs it.",
    actions: [
      { label: "API reference", href: LINKS.apiDocs },
      { label: "Download the SDK", href: LINKS.sdkKit },
    ],
  },
  {
    t: "Direct calls",
    status: "live",
    fit: "Full control, nothing to install",
    d: "Call the contracts and the SAFU API from your own code, the same calls safustaking.com makes today.",
    actions: [{ label: "See the calls", section: "in-calls" }],
  },
];

/** Side-nav entries; each id is a section on the page. */
export const SECTIONS = [
  { id: "in-add", label: "What you add" },
  { id: "in-types", label: "Your app type" },
  { id: "in-tech", label: "Technical details" },
  { id: "in-wallets", label: "Two kinds of wallet", sub: true },
  { id: "in-calls", label: "The calls", sub: true },
  { id: "in-build", label: "Ways to build", sub: true },
  { id: "in-terms", label: "Contracts, terms, support", sub: true },
  { id: "in-look", label: "How it looks" },
  { id: "in-contact", label: "Talk to us" },
];
