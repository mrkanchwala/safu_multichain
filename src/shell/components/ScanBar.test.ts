import { describe, expect, it } from "vitest";
import { ApiError, REQUEST_TIMEOUT, SCAN_MS } from "../lib/http";
import { SCAN_PATH, scanPublic } from "../lib/scanApi";
import type { ScanReply } from "../lib/scanApi";
import { SITE } from "../lib/site";
import { errorLine, resultView } from "./ScanBar";

const copy = SITE.scan;
const note = "This is a scan result. Only a filed claim can pay out.";
const reply = (theft: ScanReply["theft"], type: string | null = null): ScanReply => ({ theft, type, note });

describe("resultView", () => {
  it("names the theft type and says cover counts only after staking", () => {
    expect(resultView(reply("yes", "stolen key"), false)).toEqual({
      tone: "yes", headline: `${copy.yes}: stolen key.`, lines: [copy.cover_line, note],
    });
  });
  it("never reads 'theft: theft'", () => {
    expect(resultView(reply("yes", "theft"), false).headline).toBe(`${copy.yes}.`);
  });
  it("says detection only for a protocol hack", () => {
    expect(resultView(reply("yes", "protocol hack"), true).lines[0]).toBe(copy.protocol_note);
  });
  it("shows the backend's note for no and unsure", () => {
    expect(resultView(reply("no"), false)).toEqual({ tone: "no", headline: copy.no, lines: [note] });
    expect(resultView(reply("unsure"), false)).toEqual({ tone: "unsure", headline: copy.unsure, lines: [note] });
  });
});

describe("errorLine", () => {
  it("maps each refusal code to its plain line", () => {
    for (const [code, line] of Object.entries(copy.errors)) {
      expect(errorLine(new ApiError(429, code))).toBe(line);
    }
  });
  it("shows the backend's own input line for a 400", () => {
    expect(errorLine(new ApiError(400, "That is not a transaction hash."))).toBe("That is not a transaction hash.");
  });
  it("turns a timeout into the shared line, never a raw code", () => {
    expect(errorLine(new ApiError(0, REQUEST_TIMEOUT))).not.toContain(REQUEST_TIMEOUT);
  });
});

describe("scanPublic", () => {
  it("posts the trimmed hash and protocol to the scan route with the scan timeout", async () => {
    const calls: unknown[][] = [];
    const post = (async (...args: unknown[]) => { calls.push(args); return reply("no"); }) as never;
    await scanPublic("  0xabc ", " ", post);
    expect(calls).toEqual([[SCAN_PATH, { tx_hash: "0xabc", protocol: "" }, SCAN_MS]]);
  });
});
