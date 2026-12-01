// The public scan (M34, B47 item 8): POST /scan/public on the Stellar pool's API, the site's one mainnet
// scanner. No wallet, no signature. The reply is three fields by design (backend public_scan.py).
import { SCAN_MS, postJson } from "./http";

export type Theft = "yes" | "no" | "unsure";

export interface ScanReply {
  theft: Theft;
  /** Plain theft type when theft == "yes" ("stolen key", "protocol hack", ...). */
  type: string | null;
  note: string;
}

export const SCAN_PATH = "/scan/public";

type Post = typeof postJson;

/** `protocol` only for a protocol hack; otherwise the backend finds the wallet that lost. `post` is injectable for tests. */
export function scanPublic(txHash: string, protocol: string, post: Post = postJson): Promise<ScanReply> {
  return post<ScanReply>(SCAN_PATH, { tx_hash: txHash.trim(), protocol: protocol.trim() }, SCAN_MS);
}
