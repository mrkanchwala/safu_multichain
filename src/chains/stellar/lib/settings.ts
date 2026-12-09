// The pool's live settings (settings.rs `get_setting`), so the site never shows or checks a number the pool
// does not use. A settings change (admin + co-signer + 7-day timelock) shows up here by itself.
// Built for the multichain USDC pool (audit freeze 2026-11-18); the older r3 pool numbers its keys differently.
import { LEDGERS_PER_DAY } from "./network";
import { poolId, readContract, u32 } from "./soroban";

/** settings.rs `SettingKey`, in order: a key's number is its position (settings.test.ts checks the source). */
export const SETTING_KEYS = [
  "MinStakeBps", "MaxStakeBps", "StakerYieldBps", "CooldownLedgers", "VestingLedgers",
  "AdmitLowBps", "AdmitMidBps", "AdmitHighBps", "PayoutLowBps", "PayoutMidBps", "PayoutHighBps",
  "BackerNoticeSeconds", "PoolCap", "BackerYieldBps", "PauseMaxSecs", "PauseGapSecs",
  "TierARatio", "TierBRatio", "TierCRatio", "TimeGateLedgers", "ClaimWindowSecs",
  "ApproveWindowSecs", "InactivitySecs", "BackerMaturitySecs", "DripMinSecs", "DripMaxSecs",
  "PointsRateStaker", "PointsRateBacker",
] as const;
export type SettingName = (typeof SETTING_KEYS)[number];

export const readSetting = async (name: SettingName): Promise<bigint> =>
  BigInt(await readContract<bigint>(poolId(), "get_setting", [u32(SETTING_KEYS.indexOf(name))]));

const ledgersToSecs = (ledgers: bigint) => Number((ledgers * 86_400n) / BigInt(LEDGERS_PER_DAY));

/** The rules a partner page states. Per stake: what a NEW stake gets. */
export type PoolRules = {
  maxMultiple: number;
  timeGateSecs: number;
  claimWindowSecs: number;
  cooldownSecs: number;
  vestingSecs: number;
};

export async function readPoolRules(): Promise<PoolRules> {
  const [tierA, timeGate, claimWindow, cooldown, vesting] = await Promise.all(
    (["TierARatio", "TimeGateLedgers", "ClaimWindowSecs", "CooldownLedgers", "VestingLedgers"] as const).map(readSetting),
  );
  return {
    maxMultiple: Number(tierA),
    timeGateSecs: ledgersToSecs(timeGate),
    claimWindowSecs: Number(claimWindow),
    cooldownSecs: ledgersToSecs(cooldown),
    vestingSecs: ledgersToSecs(vesting),
  };
}

/** Pool cap and min/max stake bps (stake.rs: min/max stake = pool cap x bps / BPS_DENOMINATOR). */
export async function readStakeSettings(): Promise<{ cap: bigint; minBps: bigint; maxBps: bigint }> {
  const [cap, minBps, maxBps] = await Promise.all((["PoolCap", "MinStakeBps", "MaxStakeBps"] as const).map(readSetting));
  return { cap, minBps, maxBps };
}
