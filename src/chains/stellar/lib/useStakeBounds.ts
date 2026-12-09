import { readStakeBoundsShared } from "./reads";
import type { StakeBounds } from "./network";
import { useLiveRead } from "./useLiveRead";

/** The pool's live stake limits; null while loading or while the read keeps failing (staking stays off). */
export function useStakeBounds(): StakeBounds | null {
  return useLiveRead(readStakeBoundsShared);
}
