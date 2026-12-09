// Mockups: an example partner app ("Acme Wallet", a made-up brand) on phone and desktop, with the
// SAFU widget on its Protect screen. The widget has its own Stake / Cover / Claim / Payout tabs and
// takes the partner's accent colour (--mk-accent). Both frames share one selected tab.
import { useState, type ComponentType } from "react";
import { RULES, STEPS, type StepName } from "./content";
import { usePoolRuleText } from "./rules";
import "./mockups.css";

function StakeScreen() {
  const pool = usePoolRuleText();
  return (
    <div className="mk-screen">
      <div className="mk-title">Protect your wallets</div>
      <div className="mk-card">
        <div className="mk-small">Stake from this account</div>
        <div className="mk-big">10 USDC</div>
      </div>
      <ul className="mk-list">
        <li>Covers up to {RULES.max_covered} wallets</li>
        <li>Code pays up to {pool.max_multiple} your stake if crypto is stolen</li>
      </ul>
      <div className="mk-btn">Stake and protect</div>
    </div>
  );
}

function CoverScreen() {
  return (
    <div className="mk-screen">
      <div className="mk-title">Add a wallet</div>
      <div className="mk-small">Send this exact amount from the wallet to itself:</div>
      <div className="mk-code">
        <span>0.0001234 XLM</span>
        <span className="mk-copy">Copy</span>
      </div>
      <div className="mk-code">
        <span>GB7K…Q2LM</span>
        <span className="mk-copy">Copy</span>
      </div>
      <div className="mk-btn">I've sent it</div>
      <div className="mk-row">
        <span>Savings wallet</span>
        <span className="mk-ok">Covered</span>
      </div>
    </div>
  );
}

function ClaimScreen() {
  return (
    <div className="mk-screen">
      <div className="mk-title">Crypto stolen?</div>
      <div className="mk-small">Paste the transaction that took your crypto.</div>
      <div className="mk-input">5Kx9…f3Pa</div>
      <div className="mk-btn">Check and file claim</div>
      <div className="mk-small">SAFU checks it against your covered wallets and shows the result here.</div>
    </div>
  );
}

function PayoutScreen() {
  return (
    <div className="mk-screen">
      <div className="mk-title">Your payout</div>
      <div className="mk-card">
        <div className="mk-small">Claim approved</div>
        <div className="mk-big">1,200 USDC</div>
        <div className="mk-bar" aria-hidden="true">
          <span />
        </div>
      </div>
      <div className="mk-row">
        <span>Ready now</span>
        <span className="mk-ok">180 USDC</span>
      </div>
      <div className="mk-btn">Collect</div>
    </div>
  );
}

const SCREEN: Record<StepName, ComponentType> = {
  Stake: StakeScreen,
  Cover: CoverScreen,
  Claim: ClaimScreen,
  Payout: PayoutScreen,
};

type TabProps = { screen: StepName; onSelect: (s: StepName) => void };

/** The SAFU widget as it sits inside the partner's Protect screen. */
function Widget({ screen, onSelect, label }: TabProps & { label: string }) {
  const Screen = SCREEN[screen];
  return (
    <div className="mk-widget">
      <div className="mk-widget-head">
        <span className="mk-safu">SAFU</span>
        <span>Theft cover</span>
      </div>
      <div className="mk-tabs" role="tablist" aria-label={label}>
        {STEPS.map((s) => (
          <button key={s} role="tab" aria-selected={s === screen} className={s === screen ? "active" : ""} onClick={() => onSelect(s)}>
            {s}
          </button>
        ))}
      </div>
      <Screen />
      <div className="mk-widget-foot">Signed with Acme Wallet · Powered by SAFU</div>
    </div>
  );
}

function Logo() {
  return (
    <span className="mk-logo">
      <i aria-hidden="true">A</i>Acme Wallet
    </span>
  );
}

const NAV = ["Home", "Swap", "Protect", "Settings"];

function Phone(props: TabProps) {
  return (
    <figure className="mk-phone">
      <div className="mk-notch" aria-hidden="true" />
      <div className="mk-app-top">
        <Logo />
        <span className="mk-avatar" aria-hidden="true" />
      </div>
      <div className="mk-page-title">Protect</div>
      <Widget {...props} label="Phone widget" />
      <nav className="mk-tabbar" aria-hidden="true">
        {NAV.map((n) => (
          <span key={n} className={n === "Protect" ? "active" : ""}>
            {n}
          </span>
        ))}
      </nav>
      <figcaption>Phone</figcaption>
    </figure>
  );
}

function Desktop(props: TabProps) {
  return (
    <figure className="mk-desktop">
      <div className="mk-chrome" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>app.acme.example/protect</span>
      </div>
      <div className="mk-desk">
        <div className="mk-side" aria-hidden="true">
          <Logo />
          {["Portfolio", ...NAV.slice(1)].map((n) => (
            <span key={n} className={n === "Protect" ? "active" : ""}>
              {n}
            </span>
          ))}
        </div>
        <div className="mk-desk-main">
          <div className="mk-page-title">Protect</div>
          <Widget {...props} label="Desktop widget" />
        </div>
      </div>
      <figcaption>Desktop</figcaption>
    </figure>
  );
}

export function Mockups() {
  const [screen, setScreen] = useState<StepName>(STEPS[0]);
  return (
    <div className="mk">
      <p>
        An example app with SAFU on its Protect screen: the widget looks the same in every app type, takes your
        colours and switches when you tap Stake, Cover, Claim or Payout inside it.
      </p>
      <div className="mk-frames">
        <Phone screen={screen} onSelect={setScreen} />
        <Desktop screen={screen} onSelect={setScreen} />
      </div>
    </div>
  );
}
