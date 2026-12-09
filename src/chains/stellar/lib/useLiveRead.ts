import { useEffect, useState } from "react";

/** Wait before re-reading after a failed read (every RPC unreachable). */
const RETRY_MS = 10_000;

/** One read per page, shared by every caller; a failed read is dropped so the next call reads again. */
export function sharedRead<T>(read: () => Promise<T>): () => Promise<T> {
  let shown: Promise<T> | null = null;
  return () => {
    shown ??= read().catch((e) => {
      shown = null;
      throw e;
    });
    return shown;
  };
}

/** A live chain value; null while loading or while the read keeps failing (nothing then claims a number).
 *  A failed read retries, so one bad moment doesn't leave the screen blank. */
export function useLiveRead<T>(read: () => Promise<T>): T | null {
  const [value, setValue] = useState<T | null>(null);
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () =>
      read().then(
        (v) => !cancelled && setValue(() => v),
        () => {
          if (!cancelled) timer = setTimeout(load, RETRY_MS);
        },
      );
    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [read]);
  return value;
}
