// "Integrate SAFU" (#integrate), founder 2026-12-05: how a partner app puts SAFU inside its product.
// Order: what you add → app type → technical details (incl. the two wallets) → mockups → call.
// Copy and statuses live in ./content.ts; the mockups in ./Mockups.tsx.
import { useState } from "react";
import { DetailsLayout } from "../components/DetailsLayout";
import { LINKS } from "../lib/links";
import { APP_TYPES, COVERED_CHAINS, RULES, SECTIONS, STATUS, type Status } from "./content";
import { Mockups } from "./Mockups";
import { usePoolRuleText } from "./rules";
import { Chip, Flow, Options, Specs, Trust } from "./Tech";
import "./integrate.css";

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;

function Legend() {
  return (
    <ul className="in-legend">
      {(Object.keys(STATUS) as Status[]).map((k) => (
        <li key={k}>
          <Chip status={k} /> {STATUS[k].d}
        </li>
      ))}
    </ul>
  );
}

function TypePicker() {
  const [active, setActive] = useState(APP_TYPES[0].id);
  const current = APP_TYPES.find((t) => t.id === active) ?? APP_TYPES[0];
  return (
    <div className="in-picker">
      <div className="in-types" role="tablist" aria-label="App type">
        {APP_TYPES.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`in-tab-${t.id}`}
            aria-selected={t.id === active}
            aria-controls="in-type-panel"
            className={`in-type${t.id === active ? " active" : ""}`}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="in-type-panel" aria-labelledby={`in-tab-${current.id}`}>
        {current.note ? <p className="in-note">{current.note}</p> : null}
        <div className="in-steps">
          {current.steps.map((s, i) => (
            <div className="in-step" key={s.name}>
              <div className="in-step-top">
                <span className="in-step-n">{i + 1}</span>
                <h3>{s.name}</h3>
                <Chip status={s.status} />
              </div>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </div>
      <Legend />
    </div>
  );
}

/** The staking wallet and the wallets it covers. */
function WalletModel() {
  return (
    <div className="in-wallets" aria-label="Staking wallet and covered wallets">
      <div className="in-wallet in-wallet-stake">
        <b>Staking wallet</b>
        <span>The wallet in your app that your users stake with. It holds the stake and receives the payout.</span>
      </div>
      <div className="in-arrow" aria-hidden="true">
        covers
      </div>
      <div className="in-wallet">
        <b>Covered wallets, up to {RULES.max_covered}</b>
        <span>The wallets where your users keep or save larger amounts, in any app or extension.</span>
      </div>
    </div>
  );
}

function Hero() {
  const pool = usePoolRuleText();
  const toTypes = () => document.getElementById("in-types")?.scrollIntoView({ behavior: "smooth" });
  return (
    <div className="wp-head">
      <div className="tag">For partners</div>
      <h1>Theft cover inside your app</h1>
      <div className="sub-line">
        Your users stake once and protect up to {RULES.max_covered} wallets on {COVERED_CHAINS}. If crypto is
        stolen from one of them, code pays up to {pool.max_multiple} their stake, and they collect the payout in
        your app.
      </div>
      <div className="in-cta-row">
        <button className="cta-link" onClick={toTypes}>
          Pick your app type
        </button>
        <a className="in-ghost" href={LINKS.calendly} {...EXTERNAL}>
          Book a call
        </a>
      </div>
    </div>
  );
}

function WhatYouAdd() {
  return (
    <div className="slide" id="in-add">
      <h2>What you add, and what SAFU runs</h2>
      <div className="in-split">
        <div className="in-box">
          <h3>You add</h3>
          <ol>
            <li>A Protect button</li>
            <li>Your wallet's usual signing for the transactions SAFU prepares</li>
            <li>A status line on each covered wallet</li>
          </ol>
        </div>
        <div className="in-box">
          <h3>SAFU builds and runs</h3>
          <ul>
            <li>The Protect screens</li>
            <li>The pools and the ownership checks</li>
            <li>Theft detection and claims</li>
            <li>The payout schedule and the alerts</li>
          </ul>
        </div>
      </div>
      <p>Your users never connect a wallet to SAFU: your app signs, as it does for any other transaction.</p>
    </div>
  );
}

function TechDetails() {
  return (
    <div className="slide" id="in-tech">
      <h2>Technical details</h2>
      <Specs />
      <h3 className="in-sub" id="in-wallets">
        Two kinds of wallet
      </h3>
      <WalletModel />
      <ul className="tx-points">
        <li>
          Payment, swap and other apps: the wallet in your app is usually used only for your app, so it already works
          as the staking wallet.
        </li>
        <li>Wallet apps: ask users to stake from a fresh account, kept apart from the accounts they cover.</li>
        <li>Payouts are automatic because code decides them with no vote, and the user signs once to approve and then collects.</li>
      </ul>
      <h3 className="in-sub" id="in-calls">
        The calls, step by step
      </h3>
      <Flow />
      <h3 className="in-sub" id="in-build">
        Three ways to build it
      </h3>
      <Options />
      <h3 className="in-sub" id="in-terms">
        Contracts, terms and support
      </h3>
      <Trust />
    </div>
  );
}

function Contact() {
  return (
    <div className="slide" id="in-contact">
      <h2>Tell us what your app does, and we'll map the flow with you.</h2>
      <div className="in-cta-row">
        <a className="cta-link" href={LINKS.calendly} {...EXTERNAL}>
          Book a call
        </a>
        <a className="in-ghost" href={LINKS.telegramBd} {...EXTERNAL}>
          Message us on Telegram
        </a>
      </div>
    </div>
  );
}

export default function Integrate({ onBack }: { onBack: () => void }) {
  return (
    <DetailsLayout sections={SECTIONS} cross={{ label: "For protocols →", href: "#protocols" }} onBack={onBack}>
      <Hero />
      <WhatYouAdd />
      <div className="slide" id="in-types">
        <h2>What kind of app do you run?</h2>
        <TypePicker />
      </div>
      <TechDetails />
      <div className="slide" id="in-look">
        <h2>How it looks in your app</h2>
        <Mockups />
      </div>
      <Contact />
    </DetailsLayout>
  );
}
