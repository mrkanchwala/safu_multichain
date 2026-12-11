// The site's own values from hq/site.toml, baked in at build time (vite.config.ts checks every key).
// Read site values from here, never type a domain, link or chain list anywhere else.
declare const __SITE__: SiteConfig;

export interface SiteConfig {
  site: { name: string; url: string; icon: string; walletconnect_project_id: string };
  hero: { headline: string; accent: string; tagline: string };
  links: { feedback: string; x: string; telegram: string; linkedin: string; github: string; bd_intake: string; calendly: string; telegram_bd: string; sandbox_web: string; api_docs: string; sdk_kit: string; sdk_widget: string };
  chains: { enabled: string[]; default: string; labels: Record<string, string> };
  scan: ScanCopy;
  /** "Integrate SAFU" page rule values (hq/site.toml [integrate]). */
  integrate: {
    max_multiple: string;
    cover_after: string;
    claim_within: string;
    time_gate: string;
    cooldown: string;
    vesting: string;
    max_covered: string;
    max_claim_txs: string;
    proof_window: string;
  };
  /** Shown partners only (vite.config.ts drops `show = false`), in hq/site.toml order. */
  partners: Partner[];
}

/** Hero scan bar copy (hq/site.toml [scan]). `errors` maps a backend refusal code to its line. */
export interface ScanCopy {
  label: string;
  placeholder: string;
  button: string;
  button_running: string;
  protocol_open: string;
  protocol_close: string;
  protocol_placeholder: string;
  small_print: string;
  yes: string;
  no: string;
  unsure: string;
  cover_line: string;
  protocol_note: string;
  protocol_link: string;
  errors: Record<string, string>;
}

export interface Partner {
  row: string;
  name: string;
  url: string;
  logo: string;
  logo_text: string;
}

export const SITE: SiteConfig = __SITE__;

/** What a wallet shows about the site when it connects (WalletConnect and the Stellar kit). */
export const WALLET_METADATA = {
  name: SITE.site.name,
  description: SITE.hero.tagline,
  url: SITE.site.url,
  icons: [SITE.site.icon],
};
