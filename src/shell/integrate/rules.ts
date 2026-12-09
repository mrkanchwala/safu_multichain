// Rule values the partner page states that the pool itself decides, read live (settings.ts), so the page
// never shows a number the pool does not use. Values SAFU's backend decides stay in hq/site.toml [integrate].
import { fmtDuration } from "../lib/duration";
import { readPoolRules } from "../../chains/stellar/lib/settings";
import { sharedRead, useLiveRead } from "../../chains/stellar/lib/useLiveRead";

export type PoolRuleText = { max_multiple: string; claim_within: string; time_gate: string; cooldown: string; vesting: string };

/** Shown while the pool is being read (or can't be): never a guessed number. */
const PENDING = "…";

const readRules = sharedRead(readPoolRules);

export function usePoolRuleText(): PoolRuleText {
  const r = useLiveRead(readRules);
  if (!r) return { max_multiple: PENDING, claim_within: PENDING, time_gate: PENDING, cooldown: PENDING, vesting: PENDING };
  return {
    max_multiple: `${r.maxMultiple}x`,
    claim_within: fmtDuration(r.claimWindowSecs),
    time_gate: fmtDuration(r.timeGateSecs),
    cooldown: fmtDuration(r.cooldownSecs),
    vesting: fmtDuration(r.vestingSecs),
  };
}
