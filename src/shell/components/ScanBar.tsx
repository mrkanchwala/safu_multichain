import { useEffect, useRef, useState } from "react";
import { ApiError } from "../lib/http";
import { makeFriendlyError } from "../lib/friendly-error";
import { LINKS, SCAN_HASH, SCAN_ID } from "../lib/links";
import { scanPublic } from "../lib/scanApi";
import type { ScanReply, Theft } from "../lib/scanApi";
import { SITE } from "../lib/site";
import type { ScanCopy } from "../lib/site";

// Hero scan bar (M34): one box for a tx hash, a result card, no stake button (the headline and the stake box
// below make that ask). Placement and states: outputs/2026-12-01_marketing-campaign-safu-public-scanner-placement.md.

export interface ResultView {
  tone: Theft;
  headline: string;
  lines: string[];
}

/** What the result card says. Pure, so every state is tested without a backend. */
export function resultView(r: ScanReply, protocol: boolean, copy: ScanCopy = SITE.scan): ResultView {
  if (r.theft === "yes") {
    const headline = r.type && r.type !== "theft" ? `${copy.yes}: ${r.type}.` : `${copy.yes}.`;
    return { tone: "yes", headline, lines: [protocol ? copy.protocol_note : copy.cover_line, r.note] };
  }
  if (r.theft === "no") return { tone: "no", headline: copy.no, lines: [r.note] };
  return { tone: "unsure", headline: copy.unsure, lines: [r.note] };
}

const friendly = makeFriendlyError({ own: [], hints: SITE.scan.errors, patterns: [] });

/** A refusal in plain words: the backend's own input line for a 400, the copy table for its codes. */
export function errorLine(e: unknown): string {
  if (e instanceof ApiError && e.status === 400) return e.message;
  return friendly(e).message;
}

export function ScanBar() {
  const copy = SITE.scan;
  const input = useRef<HTMLInputElement>(null);
  const [tx, setTx] = useState("");
  const [protocolOpen, setProtocolOpen] = useState(false);
  const [protocol, setProtocol] = useState("");
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<ResultView | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (window.location.hash === SCAN_HASH) input.current?.focus();
  }, []);

  const ready = tx.trim().length > 0 && (!protocolOpen || protocol.trim().length > 0);

  async function scan() {
    setRunning(true);
    setView(null);
    setError(null);
    try {
      const reply = await scanPublic(tx, protocolOpen ? protocol : "");
      setView(resultView(reply, protocolOpen));
    } catch (e) {
      setError(errorLine(e));
    } finally {
      setRunning(false);
    }
  }

  function toggleProtocol() {
    setProtocolOpen((open) => !open);
    setProtocol("");
    setView(null);
    setError(null);
  }

  return (
    <form id={SCAN_ID} className="scan-bar" onSubmit={(e) => { e.preventDefault(); if (ready && !running) scan(); }}>
      <label className="scan-label" htmlFor="scan-tx">{copy.label}</label>
      <div className="scan-row">
        <div className="scan-fields">
          <input id="scan-tx" ref={input} className="scan-input" placeholder={copy.placeholder} value={tx}
            autoComplete="off" spellCheck={false} onChange={(e) => setTx(e.target.value)} />
          {protocolOpen ? (
            <input className="scan-input" placeholder={copy.protocol_placeholder} value={protocol}
              autoComplete="off" spellCheck={false} onChange={(e) => setProtocol(e.target.value)} />
          ) : null}
        </div>
        <button type="submit" className="scan-button" disabled={!ready || running}>
          {running ? copy.button_running : copy.button}
        </button>
      </div>
      <div className="scan-meta">
        <button type="button" className="scan-switch" onClick={toggleProtocol}>
          {protocolOpen ? copy.protocol_close : copy.protocol_open}
        </button>
        <span>{copy.small_print}</span>
      </div>
      {view ? (
        <div className={`scan-result ${view.tone}`} role="status">
          <div className="scan-headline">{view.headline}</div>
          {view.lines.map((line) => <div key={line}>{line}</div>)}
          {protocolOpen ? (
            <a href={LINKS.bdIntake} target="_blank" rel="noopener noreferrer">{copy.protocol_link}</a>
          ) : null}
        </div>
      ) : null}
      {error ? <div className="scan-result unsure" role="status">{error}</div> : null}
    </form>
  );
}
