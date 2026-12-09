// One way to say a period, for every chain and page (seconds in, "7 days" out).

export function fmtDuration(secs: number): string {
  const s = Math.max(0, Math.round(secs));
  if (s < 120) return `${s} seconds`;
  if (s < 7200) return `${Math.round(s / 60)} minutes`;
  if (s < 172800) return `${Math.round(s / 3600)} hours`;
  return `${Math.round(s / 86400)} days`;
}
