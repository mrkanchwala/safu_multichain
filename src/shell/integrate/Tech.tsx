// Technical details: at-a-glance specs, the call flow per step (code panel) and the three ways to build.
import { useState } from "react";
import { POOL } from "../../chains/stellar/lib/pool";
import { LINKS } from "../lib/links";
import { type BuildAction, CONTRACT_LABEL, FLOW, OPTIONS, SPECS, type Status, STATUS } from "./content";
import "./tech.css";

export function Chip({ status, label }: { status: Status; label?: string }) {
  return <span className={`in-chip in-chip-${status}`}>{label ?? STATUS[status].label}</span>;
}

/** Code with `//` comments dimmed. */
function Code({ text }: { text: string }) {
  return (
    <pre className="tx-code">
      {text.split("\n").map((line, i) => {
        const at = line.indexOf("//");
        const code = at < 0 ? line : line.slice(0, at);
        const note = at < 0 ? "" : line.slice(at);
        return (
          <div key={i}>
            {code}
            {note ? <span className="tx-comment">{note}</span> : null}
            {line ? null : " "}
          </div>
        );
      })}
    </pre>
  );
}

export function Specs() {
  return (
    <dl className="tx-specs">
      {SPECS.map((s) => (
        <div key={s.k}>
          <dt>{s.k}</dt>
          <dd>{s.v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Flow() {
  const [active, setActive] = useState(FLOW[0].name);
  const step = FLOW.find((f) => f.name === active) ?? FLOW[0];
  return (
    <div className="tx-flow">
      <div className="tx-tabs" role="tablist" aria-label="Technical flow">
        {FLOW.map((f, i) => (
          <button key={f.name} role="tab" aria-selected={f.name === active} className={f.name === active ? "active" : ""} onClick={() => setActive(f.name)}>
            <span className="tx-n">{String(i + 1).padStart(2, "0")}</span>
            <span className="tx-name">{f.name}</span>
            <Chip status={f.status} label={CONTRACT_LABEL[f.status]} />
          </button>
        ))}
      </div>
      <div className="tx-panel" role="tabpanel">
        <Code text={step.code} />
        <div className="tx-meta">
          <div className="tx-signer">
            <span>Signs</span>
            {step.signer} <Chip status={step.status} label={CONTRACT_LABEL[step.status]} />
          </div>
          <ul>
            {step.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Contract addresses (from the network config), audit status and how to reach us. */
export function Trust() {
  const contracts = [
    { k: "Protection pool", v: POOL.contracts.pool },
    { k: "Covered-wallet registry", v: POOL.contracts.registry },
  ];
  return (
    <div className="tx-trust">
      <div className="tx-card">
        <h3>Contracts on Stellar mainnet</h3>
        <dl className="tx-addrs">
          {contracts.map((c) => (
            <div key={c.k}>
              <dt>{c.k}</dt>
              <dd>{c.v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="tx-card">
        <h3>Audit</h3>
        <p>The new pool is being audited now, and the report will be linked here once it is published.</p>
      </div>
      <div className="tx-card">
        <h3>What partners get</h3>
        <p>
          A revenue share on the stakes your users bring, and theft cover as a reason for new users to pick your app.
          Partners with strong results can move to an exclusive partnership. Terms are open for discussion.
        </p>
      </div>
      <div className="tx-card">
        <h3>Support</h3>
        <p>We map the integration with you and answer your team directly.</p>
        <p className="tx-links">
          <a href={LINKS.calendly} target="_blank" rel="noopener noreferrer">
            Book a call
          </a>
          <a href={LINKS.telegramBd} target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
        </p>
      </div>
    </div>
  );
}

export function Options() {
  return (
    <div className="tx-options">
      {OPTIONS.map((o, i) => (
        <div className="tx-option" key={o.t}>
          <div className="tx-option-top">
            <span className="tx-n">{String(i + 1).padStart(2, "0")}</span>
            <Chip status={o.status} />
          </div>
          <h3>{o.t}</h3>
          <p className="tx-fit">{o.fit}</p>
          <p>{o.d}</p>
          <div className="tx-actions">
            {o.actions.map((a, j) => (
              <Action key={a.label} action={a} primary={j === 0} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** The card's button (first action) or plain link. A section jump scrolls: the page lives under a hash route. */
function Action({ action, primary }: { action: BuildAction; primary: boolean }) {
  const className = primary ? "tx-btn" : "tx-link";
  if (action.section) {
    const go = () => document.getElementById(action.section!)?.scrollIntoView({ behavior: "smooth" });
    return (
      <button type="button" className={className} onClick={go}>
        {action.label}
      </button>
    );
  }
  return (
    <a className={className} href={action.href} target="_blank" rel="noopener noreferrer">
      {action.label}
    </a>
  );
}
