/**
 * Central, dated facts for the taken-domain and owner-lookup guides.
 *
 * Rule: no capability or price enters guide prose or tables unless it is here
 * with an official source URL and the date it was checked. Unknown values are
 * NOT_VERIFIED, never a ✗. Evidence (raw responses, sha256, fetch log):
 * citations/tld_hubs/analysis/namemog-posthog-2026-11-30/ and
 * citations/tld_hubs/analysis/tldreviews-capabilities-2026-11-30/.
 */

export type Source = { url: string; label: string; checked: string };

export type Fact = {
  /** Cell text: "✓", "✗", "Enterprise only", "Not verified" or an exact sourced value. */
  value: string;
  source?: Source;
};

export const NOT_VERIFIED = "Not verified";

const nv = (why?: string): Fact => ({ value: why ? `${NOT_VERIFIED} (${why})` : NOT_VERIFIED });

/* ------------------------------------------------------------------ sources */

export const SRC = {
  // ICANN / IANA / IETF
  icannLookup: { url: "https://lookup.icann.org/", label: "ICANN Lookup (registration data via RDAP)", checked: "2026-11-30" },
  icannRdap: { url: "https://www.icann.org/rdap", label: "ICANN: Registration Data Access Protocol (WHOIS no longer required from 28 January 2025, except .com, .name and .post)", checked: "2026-11-30" },
  icannRdapUsers: { url: "https://www.icann.org/resources/pages/rdap-information-for-users-2018-08-31-en", label: "ICANN: Information for RDAP Users", checked: "2026-11-30" },
  icannRdp: { url: "https://www.icann.org/en/contracted-parties/consensus-policies/registration-data-policy", label: "ICANN: Registration Data Policy, effective 21 August 2025 (section 9.2 redaction, section 10 disclosure requests)", checked: "2026-11-30" },
  icannRdrs: { url: "https://www.icann.org/rdrs-en", label: "ICANN: Registration Data Request Service (RDRS)", checked: "2026-11-30" },
  icannRenewalFaq: { url: "https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en", label: "ICANN: FAQs for Registrants, Domain Name Renewals and Expiration (30-day redemption, 5-day pending delete)", checked: "2026-11-30" },
  icannErrp: { url: "https://www.icann.org/resources/pages/registrant-about-errp-2018-12-07-en", label: "ICANN: 5 Things Every Registrant Should Know About the ERRP (1 to 45-day auto-renew grace period)", checked: "2026-11-09" },
  icannErrpPolicy: { url: "https://www.icann.org/en/contracted-parties/consensus-policies/expired-registration-recovery-policy/expired-registration-recovery-policy-21-02-2024-en", label: "ICANN: Expired Registration Recovery Policy (updated 21 February 2024)", checked: "2026-11-09" },
  icannUdrp: { url: "https://www.icann.org/resources/pages/help/dndr/udrp-en", label: "ICANN: Uniform Domain-Name Dispute-Resolution Policy", checked: "2026-11-09" },
  ianaRegistrars: { url: "https://www.iana.org/assignments/registrar-ids/registrar-ids.txt", label: "IANA: Registrar IDs (NameSilo, LLC 1479, RDAP base rdap.namesilo.com)", checked: "2026-11-30" },
  rfc1035: { url: "https://www.rfc-editor.org/rfc/rfc1035.txt", label: "IETF RFC 1035: Domain names, implementation and specification (MX records)", checked: "2026-11-30" },
  rfc9162: { url: "https://www.rfc-editor.org/rfc/rfc9162.txt", label: "IETF RFC 9162: Certificate Transparency Version 2.0 (public logs of TLS certificates)", checked: "2026-11-30" },
  verisignRdapNamemog: { url: "https://rdap.verisign.com/com/v1/domain/namemog.com", label: "Verisign registry RDAP record for namemog.com", checked: "2026-11-11" },

  // NameSilo
  nsPricing: { url: "https://www.namesilo.com/pricing", label: "NameSilo: domain pricing (.com $19.99; WHOIS privacy free)", checked: "2026-11-09" },
  nsApiPrices: { url: "https://www.namesilo.com/api-reference", label: "NameSilo API getPrices (registration and renewal prices, read 12 December 2026 for the shared price dataset)", checked: "2026-12-12" },
  nsMarketplace: { url: "https://www.namesilo.com/support/v2/articles/account-options/marketplace", label: "NameSilo support: Marketplace (7.5% seller commission, no minimums, no listing fees)", checked: "2026-11-09" },
  nsBlogTaken: { url: "https://www.namesilo.com/blog/en/domain-name-search/what-to-do-if-the-domain-you-want-is-already-taken", label: "NameSilo blog: Domain Taken? What to Do Next (28 January 2026; \"Try to Buy\" via Saw.com)", checked: "2026-11-30" },
  nsBlogBackorders: { url: "https://www.namesilo.com/blog/en/domain-backorder/how-multiple-backorders-are-resolved", label: "NameSilo blog: How Multiple Backorders Are Resolved (15 January 2026; catch.club 20% + registration, private auction)", checked: "2026-11-30" },
  nsTransfers: { url: "https://www.namesilo.com/domain/transfer-domains", label: "NameSilo: domain transfers (5 to 7 days)", checked: "2026-11-09" },
  nsParking: { url: "https://www.namesilo.com/domain_parking.php", label: "NameSilo: domain parking (free, offer form)", checked: "2026-11-09" },
  nsMcp: { url: "https://mcp.namesilo.com/.well-known/mcp.json", label: "NameSilo MCP server: published method list (mcp.json, includes namesilo.checkRegisterAvailability)", checked: "2026-12-05" },
  nsWhoisPrivacy: { url: "https://www.namesilo.com/support/v2/articles/domain-manager/whois-privacy", label: "NameSilo support: WHOIS Privacy (free via PrivacyGuardian.org; not allowed for .us, .in, .tickets; .ca individuals only)", checked: "2026-11-30" },
  nsDomainDefender: { url: "https://www.namesilo.com/support/v2/articles/account-options/domain-defender", label: "NameSilo support: Domain Defender (free; up to 5 security questions; alerts for nearly 15 change types)", checked: "2026-11-30" },
  nsNameservers: { url: "https://www.namesilo.com/support/v2/articles/domain-manager/nameserver-manager", label: "NameSilo support: NameServer Manager (up to 13 nameservers, 2 required)", checked: "2026-11-30" },
  ns2fa: { url: "https://www.namesilo.com/blog/en/privacy-security/securing-your-domain-portfolio-with-two-factor-authentication", label: "NameSilo blog: Securing your domain portfolio with 2FA (app-based only, no SMS option)", checked: "2026-11-30" },
  nsRdapForm: { url: "https://www.namesilo.com/support/rdap", label: "NameSilo: RDAP Disclosure Request Form (48-hour acknowledgement, 30-day answer)", checked: "2026-11-11" },
  nsContacting: { url: "https://www.namesilo.com/support/v2/articles/policies/contacting-registrants", label: "NameSilo: Contacting Registrants", checked: "2026-11-11" },
  nsHowToBuy: { url: "https://www.namesilo.com/support/v2/articles/about/how-to-buy-domains-registered", label: "NameSilo: How to buy domains registered with NameSilo", checked: "2026-11-11" },

  // Competitors
  cfRedaction: { url: "https://developers.cloudflare.com/registrar/account-options/whois-redaction/", label: "Cloudflare Registrar docs: WHOIS redaction (free; contact form for third parties)", checked: "2026-11-30" },
  cfWhoisRequests: { url: "https://developers.cloudflare.com/registrar/whoisrequests/", label: "Cloudflare Registrar docs: WHOIS requests (Section 10 disclosure requests by email)", checked: "2026-11-30" },
  cfFaq: { url: "https://developers.cloudflare.com/registrar/faq/", label: "Cloudflare Registrar docs: FAQ (Cloudflare nameservers required)", checked: "2026-11-30" },
  cfProtection: { url: "https://developers.cloudflare.com/registrar/custom-domain-protection/", label: "Cloudflare Registrar docs: Custom Domain Protection (Enterprise plan)", checked: "2026-11-30" },
  cf2fa: { url: "https://developers.cloudflare.com/fundamentals/user-profiles/2fa/", label: "Cloudflare docs: two-factor authentication (security keys, TOTP apps or email)", checked: "2026-11-30" },
  pbFaq: { url: "https://porkbun.com/about/porkbun-faq", label: "Porkbun FAQ (free WHOIS privacy on every extension that allows it; any nameservers; Porkbun Marketplace)", checked: "2026-11-30" },
  pb2fa: { url: "https://kb.porkbun.com/article/119-how-to-secure-your-account-with-a-physical-security-key-using-webauthn", label: "Porkbun KB: 2FA with an app and WebAuthn security keys", checked: "2026-11-30" },
  ddPrivacy: { url: "https://www.dynadot.com/domain/privacy", label: "Dynadot: pricing page (\"Free Domain Privacy\")", checked: "2026-11-30" },
  ddAccountLock: { url: "https://dynadot.com/community/help/question/what-is-account-lock", label: "Dynadot help: What is Account Lock?", checked: "2026-11-30" },
  dd2fa: { url: "https://www.dynadot.com/help/question/two-step-verification", label: "Dynadot help: two-step verification (SMS, authenticator, security key)", checked: "2026-11-30" },
  ddBackorder: { url: "https://www.dynadot.com/help/question/place-a-backorder", label: "Dynadot help: How do I place a backorder request ($5 spending requirement)", checked: "2026-11-30" },
  ncCom: { url: "https://www.namecheap.com/domains/registration/gtld/com/", label: "Namecheap: .com registration page (Domain Privacy free; tld.reviews capture)", checked: "2026-11-04" },
  ncDns: { url: "https://www.namecheap.com/support/knowledgebase/article.aspx/767/10/how-to-change-dns-for-a-domain/", label: "Namecheap KB: How to change DNS for a domain (Custom DNS: third-party nameservers)", checked: "2026-11-30" },
  ncTotp: { url: "https://www.namecheap.com/support/knowledgebase/article.aspx/9253/45/how-can-i-enabledisable-twofactor-authentication/", label: "Namecheap KB: two-factor authentication (authenticator app is one option; tld.reviews capture)", checked: "2026-09-10" },

  // Backorder evidence (urlsnatcher research)
  denicWhois: { url: "https://www.denic.de/en/services/whois-service/", label: "DENIC: whois service (what the .de domain query shows for legal entities and for natural persons; RDAP and port 43)", checked: "2026-12-19" },
  denicThirdParty: { url: "https://www.denic.de/en/services/whois-service/third-party-requests-for-holder-data/", label: "DENIC: Third-party requests for holder data (name and trademark rights, authorities, garnishment, insolvency)", checked: "2026-12-19" },

  dropcatch: { url: "https://www.dropcatch.com/hiw/overview", label: "DropCatch: How it works (charged only on success)", checked: "2026-11-30" },
} satisfies Record<string, Source>;

/* ------------------------------------------------------------- price facts */

/**
 * NameSilo prices as cited on the taken-domain guide. Monitored (Q2 = .net $15.95).
 * Re-read 12 December 2026 from new-sites/_shared-prices/dist/prices.json (NameSilo API getPrices, capture run 20261212T231001Z):
 * .io registration fell from $38.99 to $37.49; .net, .co, .io renewal and .com unchanged.
 */
export const NS_PRICE = {
  comRegister: { value: "$19.99", source: SRC.nsPricing },
  netRegister: { value: "$15.95", source: SRC.nsApiPrices },
  coRegister: { value: "$19.49", source: SRC.nsApiPrices },
  ioRegister: { value: "$37.49", source: SRC.nsApiPrices },
  comRenew: { value: "$19.99", source: SRC.nsApiPrices },
  netRenew: { value: "$15.95", source: SRC.nsApiPrices },
  coRenew: { value: "$38.99", source: SRC.nsApiPrices },
  ioRenew: { value: "$69.99", source: SRC.nsApiPrices },
  marketplaceCommission: { value: "7.5%", source: SRC.nsMarketplace },
  catchClubFee: { value: "20% commission plus the domain's registration cost", source: SRC.nsBlogBackorders },
  transferDays: { value: "5 to 7 days", source: SRC.nsTransfers },
} satisfies Record<string, Fact>;

export const DROPCATCH_PRICE: Fact = { value: "Not verified", source: SRC.dropcatch };

/* -------------------------------------------------------- registrar facts */

export type RegistrarKey = "cloudflare" | "dynadot" | "namecheap" | "namesilo" | "porkbun";

export type RegistrarFacts = {
  name: string;
  /** IANA registrar ID (verified 2026-11-30 against the IANA registry). */
  ianaId: number;
  aftermarket: Fact;
  ownNameservers: Fact;
  postLoginCheck: Fact;
  /** Narrower: an extra check specifically before WHOIS-contact or nameserver edits. */
  postLoginCheckEdits: Fact;
  freePrivacy: Fact;
  privacyExceptions: Fact;
  ownerRelay: Fact;
  disclosureWorkflow: Fact;
  twoFactor: Fact;
  whoFor: string;
  whoNotFor: string;
};

/** Alphabetical. NameSilo owns this site; its row follows the same rules as everyone else's. */
export const REGISTRARS: Record<RegistrarKey, RegistrarFacts> = {
  cloudflare: {
    name: "Cloudflare",
    ianaId: 1910,
    aftermarket: nv(),
    ownNameservers: { value: "✗ (Cloudflare nameservers only)", source: SRC.cfFaq },
    postLoginCheck: { value: "Enterprise only (Custom Domain Protection)", source: SRC.cfProtection },
    postLoginCheckEdits: { value: "Enterprise only (Custom Domain Protection)", source: SRC.cfProtection },
    freePrivacy: { value: "✓ (free redaction, where the registry permits)", source: SRC.cfRedaction },
    privacyExceptions: { value: "No TLD list; redaction applies \"if permitted by the registry\"", source: SRC.cfRedaction },
    ownerRelay: { value: "✓ (web form that forwards to the registrant)", source: SRC.cfRedaction },
    disclosureWorkflow: { value: "✓ (email whoisrequest@cloudflare.com, under section 10)", source: SRC.cfWhoisRequests },
    twoFactor: { value: "Authenticator app, security key or email", source: SRC.cf2fa },
    whoFor: "Sites that already run DNS on Cloudflare and want free WHOIS redaction plus a published section 10 disclosure process.",
    whoNotFor: "Anyone who needs third-party nameservers, or an extra check on domain changes after login without an Enterprise plan.",
  },
  dynadot: {
    name: "Dynadot",
    ianaId: 472,
    aftermarket: { value: "✓ (marketplace and backorders)", source: SRC.ddBackorder },
    ownNameservers: nv(),
    postLoginCheck: { value: "✓ (Account Lock: identity check before unlocking domains or changing account details)", source: SRC.ddAccountLock },
    postLoginCheckEdits: { value: "Partial: Account Lock covers unlocking domains and account details", source: SRC.ddAccountLock },
    freePrivacy: { value: "✓ (\"Free Domain Privacy\")", source: SRC.ddPrivacy },
    privacyExceptions: nv("per-TLD list not in the page HTML"),
    ownerRelay: nv(),
    disclosureWorkflow: nv(),
    twoFactor: { value: "Authenticator app, security key or SMS", source: SRC.dd2fa },
    whoFor: "Buyers who want backorders and an aftermarket at the same registrar, Account Lock, and a choice of SMS, app or security-key 2FA.",
    whoNotFor: "Anyone who needs per-TLD privacy exceptions or a disclosure process confirmed in advance: ask Dynadot before you buy.",
  },
  namecheap: {
    name: "Namecheap",
    ianaId: 1068,
    aftermarket: nv(),
    ownNameservers: { value: "✓ (Custom DNS: point to third-party nameservers)", source: SRC.ncDns },
    postLoginCheck: nv(),
    postLoginCheckEdits: nv(),
    freePrivacy: { value: "✓ (free Domain Privacy on .com)", source: SRC.ncCom },
    privacyExceptions: nv(),
    ownerRelay: nv(),
    disclosureWorkflow: nv(),
    twoFactor: { value: "Authenticator app ✓", source: SRC.ncTotp },
    whoFor: "Owners who want free Domain Privacy on a .com, their own nameservers and authenticator-app 2FA.",
    whoNotFor: "Buyers comparing marketplace and post-login security terms: check those on Namecheap's own pages before you buy.",
  },
  namesilo: {
    name: "NameSilo",
    ianaId: 1479,
    aftermarket: { value: "✓ (Marketplace, 7.5% seller commission; catch.club backorders)", source: SRC.nsMarketplace },
    ownNameservers: { value: "✓ (up to 13, 2 required)", source: SRC.nsNameservers },
    postLoginCheck: { value: "✓ (Domain Defender: up to 5 security questions before any domain change; free)", source: SRC.nsDomainDefender },
    postLoginCheckEdits: { value: "✓ (Domain Defender questions for any domain change, incl. nameservers and contacts)", source: SRC.nsDomainDefender },
    freePrivacy: { value: "✓ (free, via PrivacyGuardian.org)", source: SRC.nsWhoisPrivacy },
    privacyExceptions: { value: "Not allowed for .us, .in, .tickets; .ca: individuals only", source: SRC.nsWhoisPrivacy },
    ownerRelay: { value: "✓ (unique @privacyguardian.org address that forwards to the owner)", source: SRC.nsWhoisPrivacy },
    disclosureWorkflow: { value: "✓ (RDAP Disclosure Request Form; 48-hour acknowledgement, 30-day answer)", source: SRC.nsRdapForm },
    twoFactor: { value: "Authenticator app only; no SMS option", source: SRC.ns2fa },
    whoFor: "Domain investors who hold, park and resell many names and want free privacy, a challenge-question layer on every domain change, their own nameservers, and a marketplace and backorder service in one account.",
    whoNotFor: "Owners of .us, .in or .tickets domains who need WHOIS privacy (not allowed there), and anyone who wants SMS as a 2FA option.",
  },
  porkbun: {
    name: "Porkbun",
    ianaId: 1861,
    aftermarket: { value: "✓ (Porkbun Marketplace and auctions)", source: SRC.pbFaq },
    ownNameservers: { value: "✓ (any DNS provider)", source: SRC.pbFaq },
    postLoginCheck: nv(),
    postLoginCheckEdits: nv(),
    freePrivacy: { value: "✓ (free on every extension that allows it)", source: SRC.pbFaq },
    privacyExceptions: { value: "No TLD list; free \"on every extension that allows it\"", source: SRC.pbFaq },
    ownerRelay: nv(),
    disclosureWorkflow: nv(),
    twoFactor: { value: "Authenticator app or WebAuthn security key; SMS not mentioned", source: SRC.pb2fa },
    whoFor: "Buyers who want free WHOIS privacy, any nameservers, security-key 2FA, and a marketplace with auctions.",
    whoNotFor: "Buyers who choose a registrar by its post-login change checks: confirm those on the registrar's own pages.",
  },
};

export const REGISTRAR_ORDER: RegistrarKey[] = ["cloudflare", "dynadot", "namecheap", "namesilo", "porkbun"];

export type RegistrarColumn = { key: keyof RegistrarFacts; label: string; caption: string };

/** Build a registrar table (rows = registrars) from chosen fact columns, plus the de-duplicated sources. */
export function registrarRows(columns: RegistrarColumn[]) {
  const sources = new Map<string, Source>();
  const rows = REGISTRAR_ORDER.map((k) => {
    const r = REGISTRARS[k];
    return [
      r.name,
      ...columns.map((c) => {
        const f = r[c.key] as Fact;
        if (f.source) sources.set(f.source.url, f.source);
        return f.value;
      }),
    ];
  });
  return { rows, sources: [...sources.values()] };
}

/** "30 November 2026" from "2026-11-30". */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}

/** Sources as guide links with their check date in the label. */
export function toLinks(sources: Source[]): { href: string; label: string }[] {
  return sources.map((s) => ({ href: s.url, label: `${s.label}, checked ${fmtDate(s.checked)}` }));
}
