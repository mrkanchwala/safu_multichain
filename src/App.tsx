import { lazy, Suspense, useEffect, useState } from "react";
import { SiteHeader } from "./shell/components/SiteHeader";
import { SiteFooter } from "./shell/components/SiteFooter";
import { AboutSection } from "./shell/components/AboutSection";
import { PartnersSection } from "./shell/components/PartnersSection";
import { Whitepaper } from "./shell/components/Whitepaper";
import { Protocols } from "./shell/components/Protocols";
import { Faq } from "./shell/components/Faq";
import { ScanBar } from "./shell/components/ScanBar";
import { SITE } from "./shell/lib/site";
import { SCAN_ID, scrollToFaqAnswer, viewFromHash } from "./shell/lib/links";
import type { View } from "./shell/lib/links";
import type { ChainAdapter, PoolTab } from "./chains/types";

// The Liquidity tab runs the pool model in web workers: its own chunk, loaded only when opened.
const Liquidity = lazy(() => import("./shell/liquidity/Liquidity"));
// The partner page (#integrate): its own chunk, loaded only when opened.
const Integrate = lazy(() => import("./shell/integrate/Integrate"));

// The four dapp tabs every pool has (2026-09-24); each adapter supplies the panel behind a tab.
const TABS: { id: PoolTab; label: string }[] = [
  { id: "stake", label: "Stake" },
  { id: "back", label: "Back the pool" },
  { id: "file", label: "File a claim" },
  { id: "collect", label: "Collect payout" },
];

// Sections of the main page that have their own nav link (the hash stays on the main view).
const MAIN_SECTIONS = ["about", "partners", SCAN_ID];

/** URL hash → page (#faq, #whitepaper, #protocols), so explainer pages can be linked and back works. */
function useHashView(): [View, (v: View) => void] {
  const [view, setView] = useState<View>(() => viewFromHash(window.location.hash));

  useEffect(() => {
    const onHash = () => {
      setView(viewFromHash(window.location.hash));
      scrollToFaqAnswer(window.location.hash); // already on the FAQ: the view doesn't change
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // New page: start at the top, except a main-page section link ("#about", "#partners"), which lands on it.
  useEffect(() => {
    const section = MAIN_SECTIONS.find((id) => window.location.hash === `#${id}`);
    if (view === "main" && section) {
      document.getElementById(section)?.scrollIntoView();
    } else if (view === "faq" && scrollToFaqAnswer(window.location.hash)) {
      // "#faq/<id>": landed on that answer
    } else {
      window.scrollTo(0, 0);
    }
  }, [view]);

  return [view, setView];
}

/** Whitepaper, FAQ and For protocols are the same for every pool: no switcher, no pool-specific copy (founder 16 Nov). */
function ExplainerPage({ view, onBack }: { view: View; onBack: () => void }) {
  if (view === "whitepaper") return <Whitepaper onBack={onBack} />;
  if (view === "protocols") return <Protocols onBack={onBack} />;
  if (view === "integrate")
    return (
      <Suspense fallback={null}>
        <Integrate onBack={onBack} />
      </Suspense>
    );
  return <Faq onBack={onBack} />;
}

/** The pool switcher (B42): one button per enabled chain, hidden when only one is enabled. Switching loads
 *  the other pool's page (`?chain=`), so its own wallet code loads; the hash (#faq …) is kept. */
function ChainSwitcher({ current }: { current: string }) {
  if (SITE.chains.enabled.length < 2) return null;
  const href = (id: string) => `?chain=${id}${window.location.hash}`;
  return (
    <div className="chain-switch" role="group" aria-label="Pool">
      {SITE.chains.enabled.map((id) => (
        <a key={id} href={href(id)} className={`chain-opt${id === current ? " active" : ""}`} aria-current={id === current}>
          {SITE.chains.labels[id]}
        </a>
      ))}
    </div>
  );
}

function Dapp({ adapter, tab, setTab }: { adapter: ChainAdapter; tab: PoolTab; setTab: (t: PoolTab) => void }) {
  const Panel = adapter.panels[tab];
  return (
    <section className="dapp">
      <div className="wrap">
        <div className="dapp-shell">
          <div className="tabs">
            {TABS.map((t) => (
              <button key={t.id} className={`tab${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <Panel />
        </div>
      </div>
    </section>
  );
}

export default function App({ adapter }: { adapter: ChainAdapter }) {
  const [view, setView] = useHashView();
  // Held here, not in Dapp, so the chosen tab survives a visit to the FAQ or whitepaper.
  const [tab, setTab] = useState<PoolTab>("stake");
  const { Badge, Wallet, Hero, Numbers } = adapter;

  const backToApp = () => {
    history.pushState(null, "", window.location.pathname + window.location.search);
    setView("main");
  };

  const header = <SiteHeader wallet={<Wallet />} view={view} />;

  if (view === "liquidity") {
    return (
      <>
        <Badge />
        {header}
        <Suspense fallback={null}>
          <Liquidity />
        </Suspense>
        <PartnersSection />
        <SiteFooter />
      </>
    );
  }

  if (view !== "main") {
    return (
      <>
        <Badge />
        {header}
        <ExplainerPage view={view} onBack={backToApp} />
      </>
    );
  }

  return (
    <>
      <Badge />
      {header}

      <section className="hero">
        <div className="wrap">
          <h1>
            {SITE.hero.headline}
            <br />
            <em>{SITE.hero.accent}</em>
          </h1>
          <p className="hero-tagline">{SITE.hero.tagline}</p>
          <ScanBar />
          <ChainSwitcher current={adapter.id} />
          <Hero />
          <div className="hero-links">
            <a href="#faq">
              Read the FAQ <span>→</span>
            </a>
            <a href="#whitepaper">
              Read the whitepaper <span>→</span>
            </a>
          </div>
        </div>
      </section>

      <Dapp adapter={adapter} tab={tab} setTab={setTab} />

      <Numbers />

      <AboutSection />

      <PartnersSection />

      <SiteFooter />
    </>
  );
}
