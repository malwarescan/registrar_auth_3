/**
 * Dated, sourced facts for the /answers pages (SPEC: citations/tld_hubs/analysis/answer-hubs-2026-12-09/SPEC.md).
 *
 * Rule: no number, fee or capability enters an answer page unless it is here with an official source that was
 * fetched on the check date, and the exact words on that page (`quote`). Unknown = the NOT_VERIFIED sentinel (printed as a blank cell), never a ✗.
 * Every page was fetched with a plain curl GET on 9 December 2026 (local time, UTC+8); raw HTML, HTTP status and
 * sha256 per page: citations/tld_hubs/analysis/answer-hubs-2026-12-09/namemog-captures/manifest.jsonl.
 * Re-read on 13 December 2026 with a plain curl GET (default user agent, no retry past a challenge): every quote on a page that
 * answered 200 still matched, so those sources carry the new date. Manifest: citations/tld_hubs/analysis/namemog-fees-2026-12-13/
 * manifest.jsonl. namesilo.com and saw.com were not re-requested (they challenge automated requests); their rows keep the date
 * of the earlier read. ICANN's renewal FAQ answered HTTP 429 and keeps its 9 December read.
 * A page that answered with a bot challenge or an error (HTTP 403/404) is recorded with its status and supports
 * no value. Values were first taken from data/blog-facts.json and re-confirmed against today's capture.
 */

/** Date of the latest fee re-check (the answer sentences print it). */
export const ANSWERS_CHECKED = "2026-12-13";
/** First publication of the /answers pages. */
export const ANSWERS_PUBLISHED = "2026-12-09";
/** First read of the pages that were not re-requested on ANSWERS_CHECKED (namesilo.com, saw.com, ICANN's HTTP 429). */
const FIRST_READ = ANSWERS_PUBLISHED;
export const NOT_VERIFIED = "Not verified";

export type AnswerSource = {
  url: string;
  label: string;
  /** Date the page was fetched for this store (YYYY-MM-DD). */
  checked: string;
  /** HTTP status of the plain GET (or of the rendered capture). Only 200 pages support values. */
  status: number;
  /** How the page was read when it was not a plain GET (e.g. a rendered-page capture). */
  method?: string;
};

const s = (url: string, label: string, status = 200, checked = ANSWERS_CHECKED): AnswerSource => ({ url, label, checked, status });

/** Pages re-read with a plain GET on 11 December 2026 for the row tags (citations/tld_hubs/analysis/namemog-tags-2026-12-11/manifest.jsonl). */
export const TAGS_CHECKED = "2026-12-11";
/** Pages read for the escrow and lease-to-own comparisons (citations/tld_hubs/analysis/namemog-saw-compare-2026-12-15/manifest.jsonl). */
export const SAW_COMPARE_CHECKED = "2026-12-14";
/**
 * Saw.com pages read from Saw.com's own site source (saw.com refuses automated requests): repo checked out at ~/saw-croutons,
 * origin/main commit 67e3e18afbb63111f65d1c6d2371a74576d6893d, dated 12 December 2026. Repo paths per page:
 * /buy-domain = src/routes/buy-domain/+page.svelte (#confidential-acquisition, from src/lib/compare/buy-taken.js) and the FAQ in
 * src/lib/semantic/pages/buy-domain-page.js; /faq = src/routes/faq/+page.js; /terms-of-service = src/routes/terms-of-service/+page.svelte;
 * /appraisals = src/lib/semantic/pages/appraisals-page.js; /fee-schedule = src/routes/fee-schedule/+page.svelte and static/provenance.json
 * (fee:self-brokerage, fee:premium-brokerage). Text extracts with sha256: citations/tld_hubs/analysis/namemog-saw-source-2026-12-16/.
 */
export const SAW_SOURCE_CHECKED = "2026-12-12";
/**
 * Broker pages read with a plain GET on 11 December 2026 for the premium-brokers post (citations/tld_hubs/analysis/
 * namemog-brokers-2026-12-11/manifest.jsonl, raw HTML + sha256): Dynadot's and MediaOptions' buyer brokerage, Sedo's broker
 * page (it answered HTTP 503 on 14 December, so its 11 December read is the one used) and Sedo's brokerage terms.
 */
export const BROKERS_READ = "2026-12-11";
/**
 * Broker answers (29 December 2026): ICANN pages read with a plain curl GET on this date (one redirect followed where
 * icann.org answered 301), raw HTML in citations/tld_hubs/analysis/namemog-broker-gaps-2026-12-29/raw/ (manifest.jsonl,
 * sha256). Escrow.com's domain FAQ (escrowConsiderations) was first read on 3 December 2026 (namemog-blog-2026-12-03/manifest.jsonl)
 * and re-read with one plain curl GET on 29 December 2026: HTTP 200, the quote still matches word for word
 * (citations/tld_hubs/analysis/namemog-escrow-refresh-2026-12-29/manifest.jsonl, sha256).
 * GoDaddy's broker page answered HTTP 403 to one plain GET on this date; it is read from the rendered capture below instead.
 */
export const BROKER_GAPS_CHECKED = "2026-12-29";
/**
 * Rendered-page captures (owner-approved source method, 29 December 2026): Firecrawl scrapes of GoDaddy's Domain Broker Service
 * page and agreement, Dynadot's seller brokerage help page and marketplace page, and Spaceship's SellerHub page, each HTTP 200.
 * Markdown, JSON metadata and the request log: citations/competitor-content-2026-12-29/raw/firecrawl/{godaddy,dynadot,spaceship}/
 * and fc_log.json (sha256 per file in data/blog-facts.json sources.*.evidence). Every quote below is copied from the capture.
 */
export const RENDERED_CHECKED = "2026-12-29";
export const RENDERED_METHOD = "Rendered-page capture (Firecrawl scrape, HTTP 200), 29 December 2026";
const rc = (url: string, label: string): AnswerSource => ({ url, label, checked: RENDERED_CHECKED, status: 200, method: RENDERED_METHOD });
/**
 * Answers batch 3 (30 December 2026): one plain curl GET per page on this date, raw HTML + sha256 in
 * citations/namemog-answers-3-2026-12-30/manifest.jsonl. Reported-sales pages (DNJournal, Domain Name Wire, DSAD) are the
 * publishers of the sale prices they list; every name and price of the appraisal test was re-found on them. Afternic's, Atom's
 * and Escrow.com's payment-plan pages were re-read and every quote used still matches word for word.
 */
export const BATCH3_CHECKED = "2026-12-30";
const b3 = (url: string, label: string): AnswerSource => ({ url, label, checked: BATCH3_CHECKED, status: 200 });
/**
 * Answers batch 4 (31 December 2026): one plain curl GET per page on this date (default user agent, no retry), raw HTML, a text
 * extract and sha256 per page in citations/namemog-answers-4-2026-12-31/manifest.jsonl. Sedo's marketplace agreement and broker
 * page answered HTTP 503 and Dynadot's help pages HTTP 403 on this date; nothing was retried and no value comes from those
 * responses (Sedo's broker page keeps its 11 December read; Dynadot's pages come from the 11 December read or the 29 December
 * rendered capture). Every quote below is copied from that day's capture.
 */
export const BATCH4_CHECKED = "2026-12-31";
const b4 = (url: string, label: string): AnswerSource => ({ url, label, checked: BATCH4_CHECKED, status: 200 });
/**
 * Answers batch 5 (1 January 2027): one plain curl GET per page on this date (default user agent, no retry), raw HTML, a text
 * extract and sha256 per page in citations/namemog-answers-5-2027-01-01/manifest.jsonl. Dynadot's marketplace and Spaceship's
 * SellerHub answered HTTP 403, and Sedo's broker and appraisal pages HTTP 503, on this date; nothing was retried and no value
 * comes from those responses (Dynadot's and Spaceship's values keep their 13 and 29 December reads; Sedo's broker page its
 * 11 December read). Every quote below is copied from that day's capture.
 */
export const BATCH5_CHECKED = "2027-01-01";
const b5 = (url: string, label: string): AnswerSource => ({ url, label, checked: BATCH5_CHECKED, status: 200 });
/**
 * Seller proceeds calculator and the Afternic vs Saw.com answer (1 January 2027): one plain curl GET per page on this date
 * (default user agent, no retry), raw HTML, a text extract and sha256 per page in
 * citations/namemog-sellercalc-2027-01-01/manifest.jsonl. Dynadot's marketplace and help pages and Spaceship's SellerHub
 * answered HTTP 403 on this date; nothing was retried and no value comes from those responses (Dynadot's and Spaceship's
 * values keep their 13 and 29 December reads). Saw.com's fees are read from Saw.com's own site source at its latest commit,
 * 2baede0 (12 December 2026), whose fee schedule, FAQ and About page match commit 67e3e18 word for word; copies with sha256
 * in the same folder. Every quote below is copied from that day's capture (verify_quotes.ts there).
 */
export const SELLCALC_CHECKED = "2027-01-01";
const sc = (url: string, label: string): AnswerSource => ({ url, label, checked: SELLCALC_CHECKED, status: 200 });

export const SRC = {
  afternicSell: s("https://www.afternic.com/sell-domains", "Afternic: Sell your domains (commission rates, $15 minimum)"),
  afternicAbout: s("https://www.afternic.com/afternic-domain-marketplace", "Afternic: About Afternic (a GoDaddy brand; 100+ distribution partners)"),
  afternicFastTransfer: s("https://www.afternic.com/fast-transfer", "Afternic: Fast Transfer (Standard and Premium Network, payout timing)"),
  danCom: s("https://dan.com/", "dan.com: answers with HTTP 301 to afternic.com/?origin=dancom", 301),
  sedoCost: s("https://faq-us.sedo.com/app/answers/detail/a_id/593", "Sedo FAQ: What is the cost to sell a domain through Sedo?"),
  sedoMls: s("https://faq-us.sedo.com/app/answers/detail/a_id/4288", "Sedo FAQ: SedoMLS Platinum and Premium 20% commission instead of 15%"),
  sedoParked: s("https://faq-us.sedo.com/app/answers/detail/a_id/988", "Sedo FAQ: Should I park my domain if I want to sell it? (10% on parked Buy Now sales)"),
  sedoPayouts: s("https://faq-us.sedo.com/app/answers/detail/a_id/1246", "Sedo FAQ: How can I receive payments from Sedo?"),
  sedoBuyerCost: s("https://faq-us.sedo.com/app/answers/detail/a_id/1127", "Sedo FAQ: How much will it cost me to buy a domain listed on Sedo?"),
  sedoSell: s("https://sedo.com/us/sell-domains/", "Sedo: Sell domains (SedoMLS, 650+ partners)"),
  sedoPriceList: s("https://sedo.com/us/what-we-offer/price-list/", "Sedo: Price list (commissions and minimum fees by extension category)"),
  porkbunMarketplaceTerms: s("https://porkbun.com/legal/agreement/marketplace_agreement", "Porkbun: Marketplace agreement (7% seller commission)"),
  sawFeeSchedule: s("https://saw.com/fee-schedule", "Saw.com: Fee schedule (self, premium and buyer brokerage)", 200, FIRST_READ),
  namecheapMarketCommission: s("https://www.namecheap.com/support/knowledgebase/article.aspx/499/15/do-you-charge-a-commission-for-sellingbuying-domains-on-the-namecheap-market-buy-now-platform/", "Namecheap: Commission on Namecheap Market Buy Now sales"),
  atomSellerTerms: s("https://www.atom.com/help/article/domain-marketplace-terms-conditions-sellers", "Atom: Domain Marketplace terms and conditions for sellers (Squadhelp LLC dba Atom)"),
  atomCommission: s("https://www.atom.com/help/article/atom-com-marketplace-commission-structure", "Atom: Marketplace commission structure ($100 retail minimum)"),
  atomBuyerTerms: s("https://www.atom.com/help/article/domain-marketplace-terms-conditions-buyers", "Atom: Domain Marketplace terms and conditions for buyers"),
  atomListings: s("https://www.atom.com/help/article/what-are-standard-plus-and-premium-listings", "Atom help: Standard, Plus and Premium listings (no listing fees on Standard and Plus)"),
  squadhelp: s("https://www.squadhelp.com/", "squadhelp.com", 403),
  dynadotMarket: s("https://www.dynadot.com/market", "Dynadot: Domain marketplace (10% on user listings and auctions, 5% Pay Link)"),
  dynadotOpenMarketplace: s("https://www.dynadot.com/help/question/open-marketplace", "Dynadot help: Open marketplace (10% commission, no listing fee)"),
  dynadotPayout: s("https://www.dynadot.com/help/question/request-payout", "Dynadot help: How do I withdraw my Dynadot account balance?"),
  dynadotExpiredHelp: s("https://www.dynadot.com/help/question/what-is-expired-auction", "Dynadot help: Expired domain auctions, how bidding works"),
  nsBrokerBlog: s(
    "https://www.namesilo.com/blog/en/domain-investing/how-to-use-a-domain-broker-to-buy-a-taken-domain-anonymously",
    "NameSilo blog: How to use a domain broker to buy a taken domain anonymously (Marketplace 7.5%, no escrow fees)", 200, FIRST_READ),
  nsSellBlog: s("https://www.namesilo.com/blog/en/domain-names/how-to-sell-a-domain-name", "NameSilo blog: How to sell a domain name (payouts by PayPal, Account Funds or Wire Transfer)", 200, FIRST_READ),
  // Read in the owner's Safari on 11 December 2026 (a plain request met a bot challenge): citations/tld_hubs/analysis/namemog-tags-2026-12-11/manifest.jsonl.
  nsMarketplace: s("https://www.namesilo.com/support/v2/articles/account-options/marketplace", "NameSilo support: Marketplace (7.5% commission, no minimums or listing fees)", 200, TAGS_CHECKED),
  nsHowToBuy: s("https://www.namesilo.com/support/v2/articles/about/how-to-buy-domains-registered", "NameSilo support: How to buy domains registered with NameSilo", 200, FIRST_READ),
  nsExpiredAuctions: s("https://www.namesilo.com/support/v2/articles/account-options/expired-domain-auction-frequently-asked-questions", "NameSilo support: Expired domain auction FAQ", 200, FIRST_READ),
  nsBlogBackorders: s("https://www.namesilo.com/blog/en/domain-backorder/how-multiple-backorders-are-resolved", "NameSilo blog: How multiple backorders are resolved (catch.club 20% plus registration)", 200, FIRST_READ),
  escrowFees: s("https://www.escrow.com/fee-calculator", "Escrow.com: Fees and calculator (USD tiers)"),
  escrowWhoPays: s("https://www.escrow.com/support/faqs/who-is-responsible-for-paying-escrow-fees-to-escrowcom", "Escrow.com FAQ: Who is responsible for paying escrow fees?"),
  flippaPricing: s("https://flippa.com/pricing", "Flippa: Pricing (online-business listings; no domain-specific fee stated)"),
  godaddyAuctions: s("https://auctions.godaddy.com/", "GoDaddy Auctions", 403),
  googleSpam: s("https://developers.google.com/search/docs/essentials/spam-policies", "Google Search Central: Spam policies (expired domain abuse)"),
  icannRenewalFaq: s("https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en", "ICANN: FAQs for registrants, domain name renewals and expiration", 200, FIRST_READ),
  icannLookup: s("https://lookup.icann.org/", "ICANN Lookup (registration data via RDAP)"),
  // Escrow and lease-to-own comparison (14 December 2026): plain curl GET, raw HTML + sha256 in
  // citations/tld_hubs/analysis/namemog-saw-compare-2026-12-15/manifest.jsonl. Saw.com was not requested; its rows use the 8 December fee schedule capture.
  afternicLeaseToOwn: s("https://www.afternic.com/lease-to-own", "Afternic: Lease to Own (terms up to 60 months, seller commission discounts)", 200, SAW_COMPARE_CHECKED),
  escrowHolding: s("https://www.escrow.com/domain-name-holding", "Escrow.com: Domain name holding (Holding Fee, 3 months to 5 years)", 200, SAW_COMPARE_CHECKED),
  escrowHowItWorks: s("https://www.escrow.com/domains/how-it-works", "Escrow.com: How to buy and sell domains (who holds the payment)", 200, SAW_COMPARE_CHECKED),
  escrowDuration: s("https://www.escrow.com/support/faqs/how-long-does-the-escrow-process-take", "Escrow.com FAQ: How long does the escrow process take?", 200, SAW_COMPARE_CHECKED),
  atomPaymentPlan: s("https://www.atom.com/help/article/buying-a-domain-on-a-payment-plan", "Atom help: Buying a domain on a payment plan", 200, SAW_COMPARE_CHECKED),
  atomPaymentPlanTerms: s("https://www.atom.com/help/article/purchasing-a-domain-on-payment-plan-terms-for-buyers", "Atom: Purchasing a domain on a payment plan, terms for buyers", 200, SAW_COMPARE_CHECKED),
  atomBroker: s("https://www.atom.com/domain-broker", "Atom: Domain broker service ($64 start fee, 10% if landed, escrow handled)", 200, SAW_COMPARE_CHECKED),
  atomTransfer: s("https://www.atom.com/help/article/how-does-the-domain-transfer-process-work", "Atom help: How does the domain transfer process work?", 200, SAW_COMPARE_CHECKED),
  sedoTransferHelp: s("https://faq-us.sedo.com/app/answers/detail/a_id/1152", "Sedo FAQ: Does the commission fee include Sedo's help with the transfer?", 200, SAW_COMPARE_CHECKED),
  sedoBrokerTransfer: s("https://faq-us.sedo.com/app/answers/detail/a_id/1149", "Sedo FAQ: Is the Domain Transfer Service included when working with Sedo's brokers?", 200, SAW_COMPARE_CHECKED),
  brannansBuy: s("https://www.brannans.com/buy-a-domain/", "Brannans: Buy a domain ($69.99 deposit, 15% commission, Escrow.com)", 200, SAW_COMPARE_CHECKED),
  // Saw.com, from its site source at commit 67e3e18 (see SAW_SOURCE_CHECKED).
  sawBuyDomain: s("https://saw.com/buy-domain", "Saw.com: Buy a domain (confidential acquisition, timeline, escrow and transfer)", 200, SAW_SOURCE_CHECKED),
  sawFaq: s("https://saw.com/faq", "Saw.com: FAQ (payment, escrow partners, payment-plan default)", 200, SAW_SOURCE_CHECKED),
  sawTerms: s("https://saw.com/terms-of-service", "Saw.com: Terms of service (escrow, time-structured transactions)", 200, SAW_SOURCE_CHECKED),
  sawAppraisals: s("https://saw.com/appraisals", "Saw.com: Free domain appraisal (how the estimate is made)", 200, SAW_SOURCE_CHECKED),
  // Saw.com's broker value (29 December 2026), same site source: the About page renders the "Saw.com In Numbers" stats
  // (src/lib/services/data.js sawBusinessStats; src/lib/semantic/verified-facts.js states them as "Saw.com reports more than ...",
  // with the homepage as sourceUrl, which this store does not cite) and the languages its brokers speak (src/routes/about/+page.js).
  sawAbout: s("https://saw.com/about", "Saw.com: About (track record in numbers, languages its brokers speak)", 200, SAW_SOURCE_CHECKED),
  // Broker answers (29 December 2026). Buyer brokerage pages from the 11 December read (BROKERS_READ).
  dynadotBuyBroker: s("https://www.dynadot.com/help/question/buy-domain-broker-service", "Dynadot help: Buy domain broker service ($19.99 non-refundable fee, 10% commission, $50 minimum)", 200, BROKERS_READ),
  mediaOptionsBuy: s("https://mediaoptions.com/domain-aquisitions/", "MediaOptions: Domain acquisitions (typically 10%, $2,500 minimum, no upfront costs)", 200, BROKERS_READ),
  sedoBrokerService: s("https://sedo.com/us/services/broker-service/", "Sedo: Domain broker service ($99 non-refundable on acceptance, 20% on success)", 200, BROKERS_READ),
  sedoBrokerTerms: s("https://sedo.com/us/about-us/policies/domain-brokerage-services-terms-and-conditions/", "Sedo: Domain brokerage services terms and conditions (seller exclusivity)", 200, BROKERS_READ),
  escrowConsiderations: s(
    "https://www.escrow.com/support/faqs/are-there-special-escrow-considerations-when-dealing-with-domain-names",
    "Escrow.com FAQ: Special escrow considerations for domain names (confirm the seller owns the domain)", 200, BROKER_GAPS_CHECKED),
  icannRdapPage: s(
    "https://www.icann.org/en/contracted-parties/registry-operators/resources/registration-data-access-protocol",
    "ICANN: Registration Data Access Protocol (RDAP required; WHOIS no longer required from 28 January 2025, except .com, .name and .post)", 200, BROKER_GAPS_CHECKED),
  icannRegDataPolicy: s("https://www.icann.org/en/contracted-parties/consensus-policies/registration-data-policy", "ICANN: Registration Data Policy (sections 9.1 and 9.2: what registration data shows and what may be redacted)", 200, BROKER_GAPS_CHECKED),
  icannTransferPolicy: s("https://www.icann.org/en/contracted-parties/accredited-registrars/transfer-policy-01-06-2016-en", "ICANN: Transfer Policy (section I.A.5.2: the AuthInfo code goes to the Registered Name Holder)", 200, BROKER_GAPS_CHECKED),
  icannEppCodes: s("https://www.icann.org/resources/pages/epp-status-codes-2014-06-16-en", "ICANN: EPP status codes, what do they mean and why should I know?", 200, BROKER_GAPS_CHECKED),
  // Rendered-page captures (RENDERED_CHECKED, 29 December 2026).
  godaddyBrokerService: rc("https://www.godaddy.com/domains/domain-broker", "GoDaddy: Domain Broker Service ($99.99 per domain, non-refundable, plus 20% commission)"),
  godaddyBrokerAgreement: rc("https://www.godaddy.com/legal/agreements/domain-broker-service-agreement", "GoDaddy: Domain Broker Service Agreement (buyer deposit, funds verified before release)"),
  dynadotSellBroker: rc("https://www.dynadot.com/help/question/sell-domain-broker-service", "Dynadot help: Sell domain broker service (inbound 10%, $50 minimum; outbound 15%)"),
  spaceshipSellerHub: rc("https://www.spaceship.com/sellerhub/", "Spaceship: SellerHub (10% seller commission)"),
  // MediaOptions' seller brokerage page, from the 11 December read (BROKERS_READ).
  mediaOptionsSell: s("https://mediaoptions.com/domain-broker/", "MediaOptions: Domain broker (15% seller commission, $1,000 minimum)", 200, BROKERS_READ),
  // Answers batch 3 (BATCH3_CHECKED, 30 December 2026).
  dnjArchive: b3("https://www.dnjournal.com/archive/domainsales-archive.htm", "DNJournal: Domain sales archive (the 2026 biweekly sales reports)"),
  dnjReport1129: b3("https://www.dnjournal.com/archive/domainsales/2026/1216.htm", "DNJournal: Sales report for the two weeks ending 29 November 2026"),
  dnjYtdChart: b3("https://www.dnjournal.com/ytd-sales-charts.htm", "DNJournal: 2026 year-to-date top sales charts"),
  dnwSedo1104: b3("https://domainnamewire.com/2026/11/04/twenty-new-end-user-domain-sales/", "Domain Name Wire: Twenty new end user domain sales (4 November 2026)"),
  dnwSedo1113: b3("https://domainnamewire.com/2026/11/13/end-user-domain-sales-up-to-600000/", "Domain Name Wire: End user domain sales up to $600,000 (13 November 2026)"),
  dnwSedo1120: b3("https://domainnamewire.com/2026/11/20/eighteen-end-user-domain-name-sales-this-week/", "Domain Name Wire: Eighteen end user domain name sales this week (20 November 2026)"),
  dnwSedo1124: b3("https://domainnamewire.com/2026/11/24/this-weeks-end-user-domain-sales-from-cannabis-directories-to-luxury-watches/", "Domain Name Wire: This week's end user domain sales (24 November 2026)"),
  dnwSedo1202: b3("https://domainnamewire.com/2026/12/02/twenty-two-end-user-domain-sales-up-to-50000/", "Domain Name Wire: Twenty-two end user domain sales up to $50,000 (2 December 2026)"),
  dnwSedo1209: b3("https://domainnamewire.com/2026/12/09/sixteen-end-user-domain-sales-up-to-190000/", "Domain Name Wire: Sixteen end user domain sales up to $190,000 (9 December 2026)"),
  dnwAtom1211: b3("https://domainnamewire.com/2026/12/11/atom-end-user-nov/", "Domain Name Wire: Atom end user sales, November 2026 (11 December 2026)"),
  dsadRecap1013: b3("https://dsad.com/auction-recap-of-october-13-2026/", "DSAD: Auction recap of October 13, 2026 (GoDaddy expired-auction closing prices)"),
  dsadRecap1127: b3("https://dsad.com/auction-recap-of-november-27-2026/", "DSAD: Auction recap of November 27, 2026 (GoDaddy expired-auction closing prices)"),
  afternicLto3: b3("https://www.afternic.com/lease-to-own", "Afternic: Lease to Own (terms up to 60 months, total cost plus applicable fees split over the months)"),
  atomPlan3: b3("https://www.atom.com/help/article/buying-a-domain-on-a-payment-plan", "Atom help: Buying a domain on a payment plan (no additional charge in most cases)"),
  atomPlanTerms3: b3("https://www.atom.com/help/article/purchasing-a-domain-on-payment-plan-terms-for-buyers", "Atom: Purchasing a domain on a payment plan, terms for buyers (10 days to fix a failed payment)"),
  escrowHolding3: b3("https://www.escrow.com/domain-name-holding", "Escrow.com: Domain name holding (Lease with Purchase holding fee, 3 months to 5 years)"),
  // Rendered-page capture (29 December 2026), citations/competitor-content-2026-12-29/raw/firecrawl/spaceship/www_spaceship_com_legal_domain_marketplace_.md
  // (sha256 b57ad507775d81124a57361c1894a9cee364fd981a194b6789d5838b6a185076), section 10, Lease-to-Own Domain Purchases.
  spaceshipLtoTerms: rc("https://www.spaceship.com/legal/domain-marketplace/", "Spaceship: Domain Marketplace Agreement (section 10, Lease-to-Own purchases)"),
  // Answers batch 4 (BATCH4_CHECKED, 31 December 2026).
  icannRegistrantFaq4: b4("https://www.icann.org/resources/pages/name-holder-faqs-2017-10-10-en", "ICANN: FAQs for registrants, transferring your domain name (60-day locks, AuthInfo within 5 days)"),
  icannTransferPolicy4: b4("https://www.icann.org/en/contracted-parties/accredited-registrars/resources/domain-name-transfers/policy", "ICANN: Transfer Policy (section I.B.6.2 five-day window; section II.C change of registrant and 60-day lock)"),
  icannRegData4: b4("https://www.icann.org/en/contracted-parties/consensus-policies/registration-data-policy", "ICANN: Registration Data Policy (section 6.6, Registrant Organization)"),
  icannRenewalFaq4: b4("https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en", "ICANN: FAQs for registrants, domain name renewals and expiration (30-day redemption, 5-day pending delete)"),
  escrowHowItWorks4: b4("https://www.escrow.com/domains/how-it-works", "Escrow.com: How to buy and sell domains online (5 steps, inspection period)"),
  escrowDuration4: b4("https://www.escrow.com/support/faqs/how-long-does-the-escrow-process-take", "Escrow.com FAQ: How long does the escrow process take? (1 to 20 business days)"),
  escrowNoTransfer4: b4("https://www.escrow.com/support/faqs/what-if-the-seller-does-not-transfer-the-domain", "Escrow.com FAQ: What if the Seller does not transfer the domain? (10 days)"),
  escrowBrokerPrivacy4: b4("https://www.escrow.com/support/faqs/as-a-broker,-how-do-i-keep-buyer,-seller,-and-transaction-information-private", "Escrow.com FAQ: As a broker, how do I keep buyer, seller and transaction information private?"),
  escrowInstructions4: b4("https://www.escrow.com/escrow-101/general-escrow-instructions", "Escrow.com: General escrow instructions (domain names; transactions involving a broker)"),
  sedoPublicity: b4("https://faq-us.sedo.com/app/answers/detail/a_id/789", "Sedo FAQ: If I buy or sell a domain through Sedo, will the transaction be publicized?"),
  sedoBuyerCost4: b4("https://faq-us.sedo.com/app/answers/detail/a_id/1127", "Sedo FAQ: How much will it cost me to buy a domain listed on Sedo? (price set through negotiation)"),
  sedoTransferHelp4: b4("https://faq-us.sedo.com/app/answers/detail/a_id/1152", "Sedo FAQ: Does the commission fee include Sedo's help with the transfer? (five transfer steps)"),
  afternicFastTransfer4: b4("https://www.afternic.com/fast-transfer", "Afternic: Fast Transfer (instant transfer; 60-day eligibility rules; Standard Network manual transfer)"),
  atomTransfer4: b4("https://www.atom.com/help/article/how-does-the-domain-transfer-process-work", "Atom help: How does the domain transfer process work? (within a few hours of payment)"),
  atomOffers: b4("https://www.atom.com/help/article/marketplace-price-request-make-an-offer-features", "Atom help: Marketplace Price Request and Make An Offer features (offer floor, counteroffers)"),
  atomBroker4: b4("https://www.atom.com/domain-broker", "Atom: Domain broker service (two to eight weeks; the owner only sees Atom)"),
  brannansBuy4: b4("https://www.brannans.com/buy-a-domain/", "Brannans: Buy a premium domain (two to six weeks; anonymous outreach; comparable sales)"),
  mediaOptionsBuy4: b4("https://mediaoptions.com/domain-aquisitions/", "MediaOptions: Domain acquisitions (2-8 weeks; anonymous; Whois privacy after transfer)"),
  // Rendered-page captures (RENDERED_CHECKED, 29 December 2026): citations/competitor-content-2026-12-29/raw/firecrawl/dynadot/
  // www_dynadot_com_market_backorder.md (sha256 fd05e3bfb4525bed0e6db04492917d18d34b3304c333b23fa89e6b34e5b231a0) and
  // www_dynadot_com_hub_aftermarket_why_hire_domain_broker.md (sha256 38ff4b2731aa3bfdb047b4e3f5d136380e8d1080e2923845a87e13e73cc7dd41).
  dynadotBackorder: rc("https://www.dynadot.com/market/backorder", "Dynadot: Domain backorders (65-75 days from expiry; no drop guaranteed)"),
  dynadotWhyBroker: rc("https://www.dynadot.com/hub/aftermarket/why-hire-domain-broker", "Dynadot: Why hire a domain broker (corporate anonymity)"),
  // Answers batch 5 (BATCH5_CHECKED, 1 January 2027).
  afternicSell5: b5("https://www.afternic.com/sell-domains", "Afternic: Sell your domains (commission rates; Buy it Now; Lease to Own commission discounts)"),
  afternicFastTransfer5: b5("https://www.afternic.com/fast-transfer", "Afternic: Fast Transfer (Standard Network manual transfer; payment released once transferred)"),
  afternicLto5: b5("https://www.afternic.com/lease-to-own", "Afternic: Lease to Own (terms up to 60 months; monthly seller payouts)"),
  afternicBroker5: b5("https://www.afternic.com/domain-broker", "Afternic: Domain brokerage (brokers for sellers and buyers)"),
  sedoCost5: b5("https://faq-us.sedo.com/app/answers/detail/a_id/593", "Sedo FAQ: What is the cost to sell a domain through Sedo? (free listing; brokerage 15%)"),
  sedoPayouts5: b5("https://faq-us.sedo.com/app/answers/detail/a_id/1246", "Sedo FAQ: How can I receive payments from Sedo? (sent once ownership change is confirmed)"),
  sedoSell5: b5("https://sedo.com/us/sell-domains/", "Sedo: Sell domains (Buy Now, Make Offer, auctions)"),
  atomSellerTerms5: b5("https://www.atom.com/help/article/domain-marketplace-terms-conditions-sellers", "Atom: Domain Marketplace terms and conditions for sellers (key points, commission, payout)"),
  atomBroker5: b5("https://www.atom.com/domain-broker", "Atom: Domain broker service ($64 to start, 10% if landed)"),
  mediaOptionsSell5: b5("https://mediaoptions.com/domain-broker/", "MediaOptions: Domain brokerage services (15% seller commission, $1,000 minimum, exclusive agreement; appraisal reports)"),
  mediaOptionsBuy5: b5("https://mediaoptions.com/domain-aquisitions/", "MediaOptions: Domain acquisitions (typically 10%, $2,500 minimum, no upfront costs)"),
  brannansHome5: b5("https://www.brannans.com/", "Brannans: Domain brokers (buy: $69.99 per domain plus 15%; sell: submit a domain, no fees to submit)"),
  brannansBuy5: b5("https://www.brannans.com/buy-a-domain/", "Brannans: Buy a premium domain (acquisition request, $69.99 deposit, Escrow.com)"),
  brannansValue5: b5("https://www.brannans.com/resources/how-to-value-a-domain-name/", "Brannans: How to value a domain name, a broker's guide"),
  domainAgentsBuyers: b5("https://domainagents.com/buyers", "DomainAgents: Buy a domain ($19.95 offer credit; 10% up to $25,000, then $2,500 plus 7.5%)"),
  domainAgentsSellers: b5("https://domainagents.com/sellers", "DomainAgents: Sellers (0% seller fee; the buyer assumes all fees)"),
  domainAgentsAssist: b5("https://domainagents.com/assist", "DomainAgents: Assist (flat $79 plus cost per domain for escrow and transfer help)"),
  domainAgentsConsulting: b5("https://domainagents.com/broker", "DomainAgents: Domain name consulting ($199 for 30 minutes; market-based price guidance)"),
  gritBuying: b5("https://www.gritbrokerage.com/buying-domains", "Grit Brokerage: Domain name acquisitions (stealth acquisition service)"),
  gritSelling: b5("https://www.gritbrokerage.com/selling-domains", "Grit Brokerage: Selling domain names (outbound sales, monthly buyer newsletter)"),
  lumisFaq: b5("https://lumis.com/faq/", "Lumis: FAQ (buyer broker only; how to get started)"),
  lumisAbout: b5("https://lumis.com/about-us/", "Lumis: About us (fee only after the domain is secured, no retainer)"),
  dnjLatest5: b5("https://www.dnjournal.com/domainsales.htm", "DNJournal: Latest domain sales report (an educational tool, not a complete list)"),
  // Rendered-page captures (RENDERED_CHECKED, 29 December 2026): citations/competitor-content-2026-12-29/raw/firecrawl/
  // dynadot/www_dynadot_com_hub_domain_investing_how_to_determine_domain_value.md (sha256 6bc8282f2c12e92ed78fce4a078ac7f1e535a11708de6bda4dff23622b47f684),
  // dynadot/www_dynadot_com_domain_appraisal.md (sha256 a10eb163b8c84f74e23d869165061ffd693cbdae9dad09b9d7756142c1e85e80) and
  // godaddy/www_godaddy_com_domain_value_appraisal.md (sha256 fd5614d3e47c0c098be4bef108bfa1f3b394127500038b067387fee30ac1b343).
  dynadotValueGuide: rc("https://www.dynadot.com/hub/domain-investing/how-to-determine-domain-value", "Dynadot: How to determine domain value (median marketplace sale; three buyer groups)"),
  dynadotAppraisalTool: rc("https://www.dynadot.com/domain/appraisal", "Dynadot: Free domain appraisal tool (what it analyzes)"),
  godaddyAppraisal: rc("https://www.godaddy.com/domain-value-appraisal", "GoDaddy: Domain appraisal (machine learning with sales data)"),
  // Seller proceeds calculator (SELLCALC_CHECKED, 1 January 2027).
  afternicSellSc: sc("https://www.afternic.com/sell-domains", "Afternic: Sell your domains (Basic and Boost commission rates, GoDaddy Aftermarket nameservers, $15 minimum)"),
  afternicLtoSc: sc("https://www.afternic.com/lease-to-own", "Afternic: Lease to Own (seller commission discount by term length)"),
  afternicLtoBlog: sc("https://blog.afternic.com/lease-to-own-down-payments/", "Afternic blog: Introducing Lease to Own down payments (29 October 2026; how commissions are worked out)"),
  sedoPriceListSc: sc("https://sedo.com/us/what-we-offer/price-list/", "Sedo: Price list (10% parked Buy Now, 15% marketplace, 20% SedoMLS, 15% seller brokerage, minimum fees)"),
  sedoCostSc: sc("https://faq-us.sedo.com/app/answers/detail/a_id/593", "Sedo FAQ: What is the cost to sell a domain through Sedo?"),
  atomListingsSc: sc("https://www.atom.com/help/article/what-are-standard-plus-and-premium-listings", "Atom help: Standard, Plus and Premium listings (7.5% Standard, 15% Plus)"),
  atomCommissionSc: sc("https://www.atom.com/help/article/atom-com-marketplace-commission-structure", "Atom: Marketplace commission structure (Premium listing commission by price)"),
  mediaOptionsSellSc: sc("https://mediaoptions.com/domain-broker/", "MediaOptions: Domain brokerage services (15% seller commission, $1,000 minimum)"),
} as const satisfies Record<string, AnswerSource>;

export type SrcId = keyof typeof SRC;

/** A number used in answer prose: the value, its unit, the page that states it and the page's own words. */
export type Num = { n: number; unit: "%" | "$" | "days" | "hours" | "count"; src: SrcId; quote: string };

const AFTERNIC_RATES =
  "By default, domain sales are charged at a standard commission rate of 30% of the Sale Price with the Afternic Boost plan, or 25% of the Sale Price with Afternic Basic. By pointing your domain names to GoDaddy Aftermarket nameservers, sales are charged at a reduced commission rate of 20% of the Sale price with the Afternic Boost plan or 15% of the Sale Price with Afternic Basic. There is a $15 minimum commission fee with all sales.";
const ATOM_RATES = "From 4.5% (AtomPay) and 7.5% (Standard) up to 15% (Plus) and 15% to 30% (Premium), taken from the sale price.";
const DYNADOT_RATES =
  "Dynadot charges a 10% fee for User Auctions and User Listings. If you already found a buyer outside the marketplace and only need to complete the transaction through a Pay Link, the fee is 5%.";
const SEDO_MLS = "Why and when do domains sold through SedoMLS Platinum and Premium have 20% commission instead of 15%?";
const ESCROW_T1 = "$0 - $5,000.00 Standard 2.6% ($50.00 minimum)";
const ESCROW_T2 = "$5,000.01 - $50,000.00 Standard 2.4% ($130.00 minimum)";
/** NameSilo Marketplace support page, read in the owner's Safari on 11 December 2026 (capture citations/pricing/captures/browser-safari-namesilo-2026-12-11/ns-support-marketplace.txt). */
const NS_PAYOUT =
  "Payouts via either Account Funds, PayPal or Wire Transfer are available either immediately or 7 days after payment receipt based upon the sale method of payment";
const NS_EXPIRED_START = "Expired domain auctions occur between 5 days after the expiration date and entering the restoration period.";
const NS_EXPIRED =
  "Expired domain auctions run until day 41 of expiration, but the original registrant may renew the domain only up to (and not including) day 31.";
const DD_EXPIRED =
  "To participate, you need a Dynadot account with at least $5 in account spending, and if you win, you pay your winning bid plus the renewal fee within 48 hours.";
const DD_DEPOSIT = "To place a bid of $2,000 or more, a deposit of 10% of the bid amount is required.";
const SEDO_BUYER =
  "If a buyer uses Sedo's buyer-side brokerage service, the application is approved, and a sales agreement is reached, the buyer will be required to pay a 20% sales commission fee in addition to the agreed purchase price and the brokerage service fee. Keep in mind that if the brokerage process is unsuccessful, the buyer is still liable for the non-refundable $99 brokerage service fee.";
const SEDO_EXPRESS = "Please note that a 3% express payment fee occurs for amounts over 500 USD/EUR/GBP when using Credit Card, Paypal or Alipay.";
const ESCROW_HOLDING = "Lease with Purchase (0.01% of the domain value OR minimum of $100) x holding period in months";
const SAW_PLAN = "Minimum Payment Plan Commission 15% of the sale price plus cost of domain transfer or $250.00 plus cost of domain transfer.";
const SAW_PLAN_NOTE = "*Minimum payment plan commission is $500.00.";
const SAW_PLAN_DEFAULT =
  "Failure of any payment due within 15 calendar days of the scheduled payment, shall render the Buyer in default, and the domain name will be returned to the Seller. No payments received prior to default by the Buyer shall be refunded.";
const SAW_PLAN_TRANSFER = "transfer the domain name to such account as we will instruct the Seller, within ten business days of our receipt of the initial payment from the buyer.";
const SAW_TIMELINE = "Straightforward transactions can complete in a few days, while most professional acquisitions take about one to four weeks.";
const ATOM_BROKER = "A one-time $64 fee to get started — that covers research and broker time. If we land the domain, we charge 10% on top.";
const BRANNANS = "If the seller agrees to sell the domain, you pay the negotiated sale price plus a 15% commission and fees at Escrow.com to securely transfer the domain to you.";
const SEDO_BROKER_TRANSFER = "Once an agreement has been reached through the use of Sedo’s brokerage services , Sedo will automatically help facilitate the transfer of funds and the transfer of the domain name; a 20% commission fee applies.";
const DD_BROKER = "The $19.99 brokerage fee is non-refundable. Dynadot's commission fee is 10% of a successful sale (with a $50 minimum regardless of the final sale price).";
const MO_BROKER = "Our fee for a successful sale is typically 10% of the final acquisition price, with a minimum of $2,500.";
const SAW_BUYER_TERM =
  "The term of our Buyer Broker service shall continue for an initial period of 120 days or until you have possession and control of the domain name, whichever occurs first. These terms shall extend into a holdover period beyond the initial period which shall automatically renew for successive holdover periods of one month. You may discontinue using our services at the conclusion of the initial period or at any time during the holdover period by notifying us that you no longer desire our services.";
const ICANN_RDAP =
  "All gTLD registries and registrars are required to provide RDAP services using the gTLD RDAP Profile , but as of 28 January 2025 they are no longer required to provide WHOIS services (except for .com, .name, and .post).";
const ICANN_AUTHINFO =
  "5.2 Registrars must provide the Registered Name Holder with the unique \"AuthInfo\" code and remove the \"ClientTransferProhibited\" within five (5) calendar days of the Registered Name Holder's initial request if the Registrar does not provide facilities for the Registered Name Holder to generate and manage their own unique \"AuthInfo\" code";
const ESCROW_CONSIDERATIONS =
  "After the Seller transfers the domain(s), the Buyer should verify the domain registrant information is reflecting their ownership correctly before authorizing the release of the payment. It is also recommended that, prior to transfer, the Buyer confirms that the Seller actually owns the domain(s) as well as performs lien and trademark searches; these are services that Escrow.com does not provide (but some Registrars do).";
const GD_FEE = "We charge an initial $99.99 non-refundable fee per domain, plus 20% commission based on the price of the sale.";
const GD_GUARANTEE =
  "We cannot guarantee the acquisition of a domain name, but Domain Broker Service guarantees that a personal domain broker will dedicate up to 30 days to mediate a sale with the domain name’s current owner.";
const GD_OFFER = "Offers are valid for as many as 10 business days and cannot be canceled unless you want to accept a counteroffer presented by the seller.";
const GD_CLOSE =
  "If we are unable to acquire the domain, the domain broker will close your claim after 30 days or after the domain owner decides not to sell their domain name. The $99.99 fee stands, as it is non-refundable and non-transferrable.";
const DD_SELL_IN = "Our commission rate for inbound seller brokerage is 10%, with a minimum fee of $50, regardless of the final sale price.";
const DD_SELL_OUT_FOR = "If your domain is considered ultra-premium, typically valued at $200,000 or more, our expert brokers can help promote it to the most relevant, qualified buyers";
const SPACESHIP_SELL = "The seller pays a 10% commission whenever they sell domain names. So, on payout, the seller will receive the domain’s selling price minus 10%, on premium domains for sale too.";
const MO_SELL = "Our commission is 15% of the final sale price, with a $1,000 minimum.";
const ICANN_RGP =
  "If deleted, the domain name will enter into a redemption period for 30 days, under which it remains available to restore. If it is not restored, the domain name will enter into PendingDelete status for 5 days.";

/* Answers batch 4 (31 December 2026): quotes from that day's captures (citations/namemog-answers-4-2026-12-31/text/). */
const ICANN_NACK = "6.2 The Registry Operator shall complete the requested transfer unless, within five (5) calendar days, Registry Operator receives a NACK protocol command from the Registrar of Record.";
const ICANN_REGISTRANT_60 =
  "Your registrar may deny a transfer request if the domain name is within 60 days of initial registration. Another situation is if the domain name is subject to a 60-day Change of Registrant lock. You cannot transfer a domain name to a different registrar within 60 days of making changes to the registrant name, organization or email address";
const ATOM_OFFER_FLOOR = "The offer must be above the minimum threshold (typically 70% or above the target selling price).";
const ATOM_COUNTER =
  "As a seller of the Domain, you can either accept the offer, reject the offer or counter the offer with an alternate price. If you counter the offer, the buyer will be notified, and they will have an opportunity to accept or reject your counter offer.";
const SEDO_PUBLIC =
  "If you buy or sell a domain through Sedo’s standard offer/counter-offer system, the domain name and sale price will be made public. You will have the option to request that this information not be published during the transfer process. Buyer and seller details are never disclosed to the public.";
const SEDO_PRIVACY_FEE = "If an agreement is reached through the use of Sedo's brokerage services , you may be charged an additional 2.5% commission fee for requesting transaction privacy.";
const ESCROW_PAYMENT_TIMES =
  "Wire payments are processed within 1 - 5 business days. PayPal and credit card payments are processed within one business day.";
const ESCROW_INSPECTION = "The Buyers and Sellers select the Inspection Period , which is between 1 - 30 days.";
const AFTERNIC_FT_RULES =
  "The domain must also be registered for 60 days or longer with a Fast Transfer supported registrar, and must not be within 30 days of expiration or under a 60-day lock.";
const SAW_TIMING =
  "Straightforward transactions can complete in a few days, while most professional acquisitions take about one to four weeks. Locating a private owner or negotiating a complex deal can take longer. Listed domains with a clear asking price are often faster.";

/* Answers batch 5 (1 January 2027): quotes from that day's captures (citations/namemog-answers-5-2027-01-01/text/). */
const AFTERNIC_LTO5 =
  "Lease to Own allows buyers to pay for a domain name over time instead of all upfront. Lease to Own provides advantages to sellers through recurring revenue streams from lease agreements and commission discounts up to 15% based on term length.";
const BRANNANS_TOOL = "If you are looking to buy or sell a domain at a price above $10,000, do not rely on a domain valuation tool alone.";
const DA_CREDIT = "Show buyers you are serious by qualifying your offer and engaging the buyer brokerage services of DomainAgents for $19.95.";
const DA_FEES = "Domain Price $25,000 USD & Under DomainAgents Fee 10% Escrow.com Fee 2.6% - 2.4% (Min. $50) Domain Price $25,001+ DomainAgents Fee $2,500 +7.5% on the amount over $25,000";
const DA_SELLER = "Domain Negotiated Sales Price 0% Date Buyer Assumes All Fees Domain Buy-It-Now / Fixed Price Sale Price 0% Date Buyer Assumes All Fees";
const DD_MEDIAN = "Most domains sell cheaply: the median sale on Dynadot's marketplace in Q2 2026 was $18.87.";

/* Seller proceeds calculator (1 January 2027): quotes from that day's captures (citations/namemog-sellercalc-2027-01-01/text/). */
const AFTERNIC_LTO_TABLE =
  "Seller commission discount by term length: 2–12 months: no commission discount 13–24 months: 5% discount 25–36 months: 10% discount 37–60 months: 15% discount";
const AFTERNIC_LTO_ZERO = "In this instance, the seller would receive a 15% commission discount, which would result in a 0% commission rate.";
const AFTERNIC_BLOG_RULE =
  "Base commission is 15% with Afternic nameservers or 25% with other nameservers, plus 5% if Boost is on. The monthly payments split the rest of the price (price minus down payment) evenly. Their commission rate is your base rate minus the term discount in the table, and never less than 0%.";
const SEDO_PL_PARKED = "If your domain is then sold directly through the Sedo marketplace, we only charge 10% of the gross sale price as a sales fee.";
const SEDO_PL_OFFER = "If your domain is sold directly through the Sedo Marketplace from a Make Offer listing or auction, 15% commission will apply.";
const SEDO_PL_MLS = "If your domain is sold or auctioned to a buyer from the SedoMLS network, we charge a fee of 20% of the gross sale price.";
const SEDO_PL_BROKER = "Sedo does not charge its fee of 15% of the gross selling price (note the minimum fee) until your domain has been successfully sold";
const ATOM_PREMIUM_TIERS = "Premium Listing Commissions: $4998 and below: 30% ... $4999 to $49,999: 25% $50,000 to $74,999: 20% Above $75,000: 15%";

/** Every number an answer may print. Keys are referenced by each answer's `uses` list (qa-answers checks parity). */
export const N = {
  nsCommission: { n: 7.5, unit: "%", src: "nsBrokerBlog", quote: "NameSilo Marketplace charges sellers 7.5% with no escrow fees." },
  atomPay: { n: 4.5, unit: "%", src: "atomSellerTerms", quote: ATOM_RATES },
  atomPayFrom: { n: 2, unit: "%", src: "atomCommission", quote: "Commission: Starting at 2% (Based on Selling Price)" },
  atomStandard: { n: 7.5, unit: "%", src: "atomSellerTerms", quote: ATOM_RATES },
  atomPlus: { n: 15, unit: "%", src: "atomSellerTerms", quote: ATOM_RATES },
  atomPremiumLow: { n: 15, unit: "%", src: "atomSellerTerms", quote: ATOM_RATES },
  atomPremiumHigh: { n: 30, unit: "%", src: "atomSellerTerms", quote: ATOM_RATES },
  atomRetailMin: { n: 100, unit: "$", src: "atomCommission", quote: "The minimum amount supported for retail transactions is $100." },
  atomCancelFee: {
    n: 5,
    unit: "%",
    src: "atomBuyerTerms",
    quote: "Purchases are non-refundable. A same-day refund may be possible for an outright purchase if the transfer has not started (5% fee).",
  },
  porkbunPayoutDays: {
    n: 15,
    unit: "days",
    src: "porkbunMarketplaceTerms",
    quote: "We issue payouts every weekday for all verified commissions on sales that are 15 days old or older.",
  },
  porkbunMarketplace: { n: 7, unit: "%", src: "porkbunMarketplaceTerms", quote: "Porkbun will take a 7% commission on all domain names sold through its marketplace." },
  sawSelf: { n: 9, unit: "%", src: "sawFeeSchedule", quote: "Self Brokerage Services 9% of the purchase price or $75.00 whichever is higher." },
  sawSelfMin: { n: 75, unit: "$", src: "sawFeeSchedule", quote: "Self Brokerage Services 9% of the purchase price or $75.00 whichever is higher." },
  sawPremium: { n: 15, unit: "%", src: "sawFeeSchedule", quote: "Premium Brokerage Services 15% of the sale price or $250.00 whichever is higher." },
  sawPremiumMin: { n: 250, unit: "$", src: "sawFeeSchedule", quote: "Premium Brokerage Services 15% of the sale price or $250.00 whichever is higher." },
  sawBuyer: { n: 15, unit: "%", src: "sawFeeSchedule", quote: "Buyer Brokerage Services 15% of the sale price +$19.99 consultative fee or $500.00 + $19.99 consultative fee whichever is higher." },
  sawBuyerFee: { n: 19.99, unit: "$", src: "sawFeeSchedule", quote: "Buyer Brokerage Services 15% of the sale price +$19.99 consultative fee or $500.00 + $19.99 consultative fee whichever is higher." },
  sawBuyerMin: { n: 500, unit: "$", src: "sawFeeSchedule", quote: "Buyer Brokerage Services 15% of the sale price +$19.99 consultative fee or $500.00 + $19.99 consultative fee whichever is higher." },
  namecheapBuyNow: { n: 10, unit: "%", src: "namecheapMarketCommission", quote: "Namecheap charges a flat commission of 10% for each Namecheap Market Buy Now transaction." },
  sedoCat2Min: { n: 200, unit: "$", src: "sedoPriceList", quote: "Top Level Domains (TLD) - Category II Minimum fee 200 USD/EUR (140 GBP)" },
  dynadotListing: { n: 10, unit: "%", src: "dynadotMarket", quote: DYNADOT_RATES },
  dynadotPayLink: { n: 5, unit: "%", src: "dynadotMarket", quote: DYNADOT_RATES },
  sedoStandard: { n: 15, unit: "%", src: "sedoMls", quote: SEDO_MLS },
  sedoMls: { n: 20, unit: "%", src: "sedoMls", quote: SEDO_MLS },
  sedoParkedBuyNow: {
    n: 10,
    unit: "%",
    src: "sedoParked",
    quote: "If a domain is sold at a Buy Now price through our marketplace and the domain is parked, then the commission fee is 10% (minimum commission always applies).",
  },
  sedoBrokerSeller: { n: 15, unit: "%", src: "sedoCost", quote: "Should you sell a domain using our brokerage service, the commission fee is 15%." },
  sedoBuyerBrokerPct: { n: 20, unit: "%", src: "sedoBuyerCost", quote: SEDO_BUYER },
  sedoBuyerBrokerFee: { n: 99, unit: "$", src: "sedoBuyerCost", quote: SEDO_BUYER },
  sedoExpressPct: { n: 3, unit: "%", src: "sedoBuyerCost", quote: SEDO_EXPRESS },
  sedoExpressOver: { n: 500, unit: "count", src: "sedoBuyerCost", quote: SEDO_EXPRESS },
  sedoPartners: { n: 650, unit: "count", src: "sedoSell", quote: "Our global sales network with more than 650 international partners" },
  afternicBasic: { n: 25, unit: "%", src: "afternicSell", quote: AFTERNIC_RATES },
  afternicBoost: { n: 30, unit: "%", src: "afternicSell", quote: AFTERNIC_RATES },
  afternicBasicNs: { n: 15, unit: "%", src: "afternicSell", quote: AFTERNIC_RATES },
  afternicBoostNs: { n: 20, unit: "%", src: "afternicSell", quote: AFTERNIC_RATES },
  afternicMin: { n: 15, unit: "$", src: "afternicSell", quote: AFTERNIC_RATES },
  afternicPartners: {
    n: 100,
    unit: "count",
    src: "afternicAbout",
    quote: "Today, there are 100+ distribution partners, including 8 of the top 10 registrars",
  },
  afternicTop: { n: 8, unit: "count", src: "afternicAbout", quote: "Today, there are 100+ distribution partners, including 8 of the top 10 registrars" },
  afternicTopOf: { n: 10, unit: "count", src: "afternicAbout", quote: "Today, there are 100+ distribution partners, including 8 of the top 10 registrars" },
  atomPremiumNoticeDays: {
    n: 30,
    unit: "days",
    src: "atomSellerTerms",
    quote: "Premium listings are exclusive, must use Atom name servers, and need 30 days’ notice to remove. Plus and Standard listings are non-exclusive",
  },
  escrowT1Pct: { n: 2.6, unit: "%", src: "escrowFees", quote: ESCROW_T1 },
  escrowT1Min: { n: 50, unit: "$", src: "escrowFees", quote: ESCROW_T1 },
  escrowT1Max: { n: 5000, unit: "$", src: "escrowFees", quote: ESCROW_T1 },
  escrowT2Max: { n: 50000, unit: "$", src: "escrowFees", quote: ESCROW_T2 },
  escrowT2Pct: { n: 2.4, unit: "%", src: "escrowFees", quote: ESCROW_T2 },
  escrowT2Min: { n: 130, unit: "$", src: "escrowFees", quote: ESCROW_T2 },
  nsPayoutDays: { n: 7, unit: "days", src: "nsMarketplace", quote: NS_PAYOUT },
  nsExpiredStart: { n: 5, unit: "days", src: "nsExpiredAuctions", quote: NS_EXPIRED_START },
  nsExpiredEnd: { n: 41, unit: "days", src: "nsExpiredAuctions", quote: NS_EXPIRED },
  nsRenewBefore: { n: 31, unit: "days", src: "nsExpiredAuctions", quote: NS_EXPIRED },
  catchClubPct: {
    n: 20,
    unit: "%",
    src: "nsBlogBackorders",
    quote: "They pay the standard backorder commission 20% plus the domain's registration cost",
  },
  dynadotExpiredSpend: { n: 5, unit: "$", src: "dynadotExpiredHelp", quote: DD_EXPIRED },
  dynadotExpiredPayHours: { n: 48, unit: "hours", src: "dynadotExpiredHelp", quote: DD_EXPIRED },
  dynadotDepositPct: { n: 10, unit: "%", src: "dynadotExpiredHelp", quote: DD_DEPOSIT },
  dynadotDepositFrom: { n: 2000, unit: "$", src: "dynadotExpiredHelp", quote: DD_DEPOSIT },
  icannRedemption: { n: 30, unit: "days", src: "icannRenewalFaq", quote: ICANN_RGP },
  icannPendingDelete: { n: 5, unit: "days", src: "icannRenewalFaq", quote: ICANN_RGP },
  afternicLtoMonths: { n: 60, unit: "count", src: "afternicLeaseToOwn", quote: "Lease to Own allows buyers to purchase a domain name over a set term of up to 60 months." },
  atomPlanMonths: { n: 24, unit: "count", src: "atomPaymentPlan", quote: "Some domains offer payment plans up to a 6 month duration while others may offer extended payment options up to 24 months or above" },
  atomPlanGraceDays: { n: 10, unit: "days", src: "atomPaymentPlanTerms", quote: "If a payment fails you have 10 days to fix it, or the plan is cancelled and earlier payments are forfeited." },
  escrowHoldingPct: { n: 0.01, unit: "%", src: "escrowHolding", quote: ESCROW_HOLDING },
  escrowHoldingMin: { n: 100, unit: "$", src: "escrowHolding", quote: ESCROW_HOLDING },
  escrowHoldingChange: { n: 250, unit: "$", src: "escrowHolding", quote: "each requested update to the payment schedule will be charged a $250 fee." },
  escrowHoldingDns: { n: 85, unit: "$", src: "escrowHolding", quote: "Each request for Administrative Changes to the held domain name will be charged a $85 fee." },
  sawPlanPct: { n: 15, unit: "%", src: "sawFeeSchedule", quote: SAW_PLAN },
  sawPlanMin: { n: 250, unit: "$", src: "sawFeeSchedule", quote: SAW_PLAN },
  sawPlanMinNote: { n: 500, unit: "$", src: "sawFeeSchedule", quote: SAW_PLAN_NOTE },
  sawPlanDefaultDays: { n: 15, unit: "days", src: "sawTerms", quote: SAW_PLAN_DEFAULT },
  atomBrokerFee: { n: 64, unit: "$", src: "atomBroker", quote: ATOM_BROKER },
  atomBrokerPct: { n: 10, unit: "%", src: "atomBroker", quote: ATOM_BROKER },
  brannansDeposit: { n: 69.99, unit: "$", src: "brannansBuy", quote: "Your $69.99 deposit secures a dedicated domain broker." },
  brannansPct: { n: 15, unit: "%", src: "brannansBuy", quote: BRANNANS },
  sedoBrokerTransferPct: { n: 20, unit: "%", src: "sedoBrokerTransfer", quote: SEDO_BROKER_TRANSFER },
  // Broker answers (29 December 2026).
  dynadotBrokerFee: { n: 19.99, unit: "$", src: "dynadotBuyBroker", quote: DD_BROKER },
  dynadotBrokerPct: { n: 10, unit: "%", src: "dynadotBuyBroker", quote: DD_BROKER },
  dynadotBrokerMin: { n: 50, unit: "$", src: "dynadotBuyBroker", quote: DD_BROKER },
  moBrokerPct: { n: 10, unit: "%", src: "mediaOptionsBuy", quote: MO_BROKER },
  moBrokerMin: { n: 2500, unit: "$", src: "mediaOptionsBuy", quote: MO_BROKER },
  sawBuyerTermDays: { n: 120, unit: "days", src: "sawTerms", quote: SAW_BUYER_TERM },
  // Saw.com's track record, as Saw.com reports it on its About page ("Saw.com In Numbers", site source 67e3e18).
  sawYears: { n: 15, unit: "count", src: "sawAbout", quote: "Years of Experience 15+" },
  sawSalesMillions: { n: 550, unit: "$", src: "sawAbout", quote: "Domain Name Sales $550M+" },
  sawRecordMillions: { n: 13, unit: "$", src: "sawAbout", quote: "Record Domain Sale $13M" },
  sawClients: { n: 5000, unit: "count", src: "sawAbout", quote: "Satisfied Clients 5,000+" },
  sedoSellerExclusiveMonths: { n: 6, unit: "count", src: "sedoBrokerTerms", quote: "you will be presented with Exclusive Brokerage Agreement for a minimum period of six (6) months" },
  icannWhoisDay: { n: 28, unit: "count", src: "icannRdapPage", quote: ICANN_RDAP },
  icannWhoisYear: { n: 2025, unit: "count", src: "icannRdapPage", quote: ICANN_RDAP },
  icannAuthInfoDays: { n: 5, unit: "days", src: "icannTransferPolicy", quote: ICANN_AUTHINFO },
  // Rendered-page captures (29 December 2026).
  godaddyBrokerFee: { n: 99.99, unit: "$", src: "godaddyBrokerService", quote: GD_FEE },
  godaddyBrokerPct: { n: 20, unit: "%", src: "godaddyBrokerService", quote: GD_FEE },
  godaddyMediateDays: { n: 30, unit: "days", src: "godaddyBrokerService", quote: GD_GUARANTEE },
  godaddyOfferDays: { n: 10, unit: "days", src: "godaddyBrokerService", quote: GD_OFFER },
  dynadotSellerPct: { n: 10, unit: "%", src: "dynadotSellBroker", quote: DD_SELL_IN },
  dynadotSellerMin: { n: 50, unit: "$", src: "dynadotSellBroker", quote: DD_SELL_IN },
  dynadotOutboundPct: { n: 15, unit: "%", src: "dynadotSellBroker", quote: "Our commission rate for outbound seller brokerage is 15%." },
  dynadotOutboundFrom: { n: 200000, unit: "$", src: "dynadotSellBroker", quote: DD_SELL_OUT_FOR },
  spaceshipSeller: { n: 10, unit: "%", src: "spaceshipSellerHub", quote: SPACESHIP_SELL },
  moSellerPct: { n: 15, unit: "%", src: "mediaOptionsSell", quote: MO_SELL },
  moSellerMin: { n: 1000, unit: "$", src: "mediaOptionsSell", quote: MO_SELL },
  // Answers batch 3 (30 December 2026).
  spaceshipLtoGraceDays: { n: 7, unit: "days", src: "spaceshipLtoTerms", quote: "The Buyer shall have seven (7) days to cure the missed payment (“Grace Period”)." },
  // Answers batch 4 (31 December 2026).
  escrowDaysLow4: { n: 1, unit: "days", src: "escrowDuration4", quote: "While most transactions are completed within 1 to 20 business days" },
  escrowDaysHigh4: { n: 20, unit: "days", src: "escrowDuration4", quote: "While most transactions are completed within 1 to 20 business days" },
  icannNackDays: { n: 5, unit: "days", src: "icannTransferPolicy4", quote: ICANN_NACK },
  icannCorLockDays: { n: 60, unit: "days", src: "icannTransferPolicy4", quote: "The Registrar must impose a 60-day inter-registrar transfer lock" },
  atomOfferFloorPct: { n: 70, unit: "%", src: "atomOffers", quote: ATOM_OFFER_FLOOR },
  sedoPrivacyPct: { n: 2.5, unit: "%", src: "sedoPublicity", quote: SEDO_PRIVACY_FEE },
  // Answers batch 5 (1 January 2027).
  afternicBuyNowLift: { n: 65, unit: "%", src: "afternicSell5", quote: "Our data shows that setting a Buy it Now price can increase your chances of selling by up to 65%." },
  afternicLtoDiscount5: { n: 15, unit: "%", src: "afternicSell5", quote: AFTERNIC_LTO5 },
  afternicLtoMonths5: { n: 60, unit: "count", src: "afternicLto5", quote: "Lease to Own allows buyers to purchase a domain name over a set term of up to 60 months." },
  afternicBasicNs5: { n: 15, unit: "%", src: "afternicSell5", quote: AFTERNIC_RATES },
  afternicBoost5: { n: 30, unit: "%", src: "afternicSell5", quote: AFTERNIC_RATES },
  afternicMin5: { n: 15, unit: "$", src: "afternicSell5", quote: AFTERNIC_RATES },
  sedoBrokerSeller5: { n: 15, unit: "%", src: "sedoCost5", quote: "Should you sell a domain using our brokerage service, the commission fee is 15%." },
  sedoAuctionFrom: { n: 59, unit: "$", src: "sedoSell5", quote: "Starting at just $59 Direct Auction" },
  atomStandard5: { n: 7.5, unit: "%", src: "atomSellerTerms5", quote: ATOM_RATES },
  atomPay5: { n: 4.5, unit: "%", src: "atomSellerTerms5", quote: ATOM_RATES },
  atomPlus5: { n: 15, unit: "%", src: "atomSellerTerms5", quote: ATOM_RATES },
  atomPremiumHigh5: { n: 30, unit: "%", src: "atomSellerTerms5", quote: ATOM_RATES },
  atomBrokerFee5: { n: 64, unit: "$", src: "atomBroker5", quote: ATOM_BROKER },
  atomBrokerPct5: { n: 10, unit: "%", src: "atomBroker5", quote: ATOM_BROKER },
  moSellerPct5: { n: 15, unit: "%", src: "mediaOptionsSell5", quote: MO_SELL },
  moSellerMin5: { n: 1000, unit: "$", src: "mediaOptionsSell5", quote: MO_SELL },
  moBrokerPct5: { n: 10, unit: "%", src: "mediaOptionsBuy5", quote: MO_BROKER },
  moBrokerMin5: { n: 2500, unit: "$", src: "mediaOptionsBuy5", quote: MO_BROKER },
  brannansFee5: { n: 69.99, unit: "$", src: "brannansHome5", quote: "$69.99 per domain + 15% commission." },
  brannansPct5: { n: 15, unit: "%", src: "brannansHome5", quote: "$69.99 per domain + 15% commission." },
  brannansToolAbove: { n: 10000, unit: "$", src: "brannansValue5", quote: BRANNANS_TOOL },
  daCredit: { n: 19.95, unit: "$", src: "domainAgentsBuyers", quote: DA_CREDIT },
  daPct: { n: 10, unit: "%", src: "domainAgentsBuyers", quote: DA_FEES },
  daTier: { n: 25000, unit: "$", src: "domainAgentsBuyers", quote: DA_FEES },
  daOverBase: { n: 2500, unit: "$", src: "domainAgentsBuyers", quote: DA_FEES },
  daOverPct: { n: 7.5, unit: "%", src: "domainAgentsBuyers", quote: DA_FEES },
  daSellerPct: { n: 0, unit: "%", src: "domainAgentsSellers", quote: DA_SELLER },
  daAssist: { n: 79, unit: "$", src: "domainAgentsAssist", quote: "For a flat rate of just $79 + cost per domain, our team offers expert guidance and support, ensuring a smooth and successful transfer for both parties." },
  daConsult: { n: 199, unit: "$", src: "domainAgentsConsulting", quote: "Domain Name Consulting $199 for a 30 minute discussion with a domain name expert." },
  daConsultMinutes: { n: 30, unit: "count", src: "domainAgentsConsulting", quote: "Domain Name Consulting $199 for a 30 minute discussion with a domain name expert." },
  dynadotMedianSale: { n: 18.87, unit: "$", src: "dynadotValueGuide", quote: DD_MEDIAN },
  // Saw.com, from its site source at commit 67e3e18 (SAW_SOURCE_CHECKED): the fee schedule (src/routes/fee-schedule/+page.svelte).
  sawWrittenAppraisal: { n: 499, unit: "$", src: "sawFeeSchedule", quote: "Written Single Appraisal $499.00" },
  sawFreeAppraisals: { n: 5, unit: "count", src: "sawFeeSchedule", quote: "5 Per day Automated Free" },
  // Seller proceeds calculator (SELLCALC_CHECKED, 1 January 2027).
  afternicBasicSc: { n: 25, unit: "%", src: "afternicSellSc", quote: AFTERNIC_RATES },
  afternicBoostSc: { n: 30, unit: "%", src: "afternicSellSc", quote: AFTERNIC_RATES },
  afternicBasicNsSc: { n: 15, unit: "%", src: "afternicSellSc", quote: AFTERNIC_RATES },
  afternicBoostNsSc: { n: 20, unit: "%", src: "afternicSellSc", quote: AFTERNIC_RATES },
  afternicMinSc: { n: 15, unit: "$", src: "afternicSellSc", quote: AFTERNIC_RATES },
  afternicLto13: { n: 5, unit: "%", src: "afternicLtoSc", quote: AFTERNIC_LTO_TABLE },
  afternicLto25: { n: 10, unit: "%", src: "afternicLtoSc", quote: AFTERNIC_LTO_TABLE },
  afternicLto37: { n: 15, unit: "%", src: "afternicLtoSc", quote: AFTERNIC_LTO_TABLE },
  afternicLtoFloor: { n: 0, unit: "%", src: "afternicLtoSc", quote: AFTERNIC_LTO_ZERO },
  afternicBoostAdds: { n: 5, unit: "%", src: "afternicLtoBlog", quote: AFTERNIC_BLOG_RULE },
  sedoParkedSc: { n: 10, unit: "%", src: "sedoPriceListSc", quote: SEDO_PL_PARKED },
  sedoOfferSc: { n: 15, unit: "%", src: "sedoPriceListSc", quote: SEDO_PL_OFFER },
  sedoMlsSc: { n: 20, unit: "%", src: "sedoPriceListSc", quote: SEDO_PL_MLS },
  sedoBrokerSc: { n: 15, unit: "%", src: "sedoPriceListSc", quote: SEDO_PL_BROKER },
  atomStandardSc: { n: 7.5, unit: "%", src: "atomListingsSc", quote: "pay 7.5% commission when one of your Standard domains sells" },
  atomPlusSc: { n: 15, unit: "%", src: "atomListingsSc", quote: "No listing fees & a flat 15% commission when one of your Plus domains sell" },
  atomPremium1: { n: 30, unit: "%", src: "atomCommissionSc", quote: ATOM_PREMIUM_TIERS },
  atomPremium2: { n: 25, unit: "%", src: "atomCommissionSc", quote: ATOM_PREMIUM_TIERS },
  atomPremium3: { n: 20, unit: "%", src: "atomCommissionSc", quote: ATOM_PREMIUM_TIERS },
  atomPremium4: { n: 15, unit: "%", src: "atomCommissionSc", quote: ATOM_PREMIUM_TIERS },
  atomPremiumTo1: { n: 4998, unit: "$", src: "atomCommissionSc", quote: ATOM_PREMIUM_TIERS },
  atomPremiumTo2: { n: 49999, unit: "$", src: "atomCommissionSc", quote: ATOM_PREMIUM_TIERS },
  atomPremiumTo3: { n: 74999, unit: "$", src: "atomCommissionSc", quote: ATOM_PREMIUM_TIERS },
  moSellerPctSc: { n: 15, unit: "%", src: "mediaOptionsSellSc", quote: MO_SELL },
  moSellerMinSc: { n: 1000, unit: "$", src: "mediaOptionsSellSc", quote: MO_SELL },
} as const satisfies Record<string, Num>;

export type NumKey = keyof typeof N;

/** "7.5%", "$5,000", "41" — how a number is printed in prose and tables. */
export function fmt(key: NumKey): string {
  const { n, unit } = N[key];
  const s = n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return unit === "%" ? `${s}%` : unit === "$" ? `$${s}` : s;
}

/** Text facts (no number in prose comes from these; table cells only). Each carries the page's own words. */
export type TextFact = { value: string; src?: SrcId; quote?: string };
const nv = (src?: SrcId, why?: string): TextFact => ({ value: why ? `${NOT_VERIFIED} (${why})` : NOT_VERIFIED, src });

export const T = {
  afternicPayout: {
    value: "Released once the domain is transferred to the buyer; with Fast Transfer the domain moves when the buyer pays",
    src: "afternicFastTransfer",
    quote: "When a domain with Fast Transfer enabled is sold, the domain is transferred to the buyer instantly.",
  },
  afternicSameRate: {
    value: "Standard rates apply in both the Standard and Premium Network",
    src: "afternicFastTransfer",
    quote: "Standard Afternic commission rates apply for names sold through both the Standard and Premium Network.",
  },
  afternicBuyerFee: nv("afternicSell", "no buyer fee stated on the seller pages"),
  afternicOwner: { value: "Afternic is a GoDaddy brand", src: "afternicAbout", quote: "Afternic, a GoDaddy brand, is the world's premier domain marketplace" },
  danCom: { value: "dan.com redirects (HTTP 301) to afternic.com", src: "danCom", quote: "HTTP 301 Location: https://afternic.com/?origin=dancom" },
  sedoPayout: {
    value: "PayPal (up to 20,000 USD, free), wire transfer, or ACH for US/Canadian accounts; sent once Sedo confirms the change of ownership",
    src: "sedoPayouts",
    quote: "Money from domain sales is sent once we've confirmed a change of ownership.",
  },
  sedoBuyerFee: {
    value: "None on the standard marketplace (the seller pays the commission); 3% express payment fee over 500 USD/EUR/GBP by card, PayPal or Alipay",
    src: "sedoBuyerCost",
    quote: "Sedo requires you to pay the agreed purchase price and nothing more. The sales commission fee is covered by the seller.",
  },
  sedoMinimum: {
    value: "No minimum fee for Category I extensions (including .com); 200 USD/EUR for Category II",
    src: "sedoPriceList",
    quote: "Top Level Domains (TLD) - Category I No minimum fee",
  },
  atomPayout: nv("atomSellerTerms", "payout methods not stated in the seller terms"),
  atomBuyerFee: {
    value: "A same-day refund of an outright purchase costs 5%",
    src: "atomBuyerTerms",
    quote: "A same-day refund may be possible for an outright purchase if the transfer has not started (5% fee).",
  },
  atomIsSquadhelp: {
    value: "Squadhelp LLC does business as Atom",
    src: "atomSellerTerms",
    quote: "you authorize Squadhelp LLC dba Atom (“Atom”) to act as your agent",
  },
  dynadotPayout: {
    value: "Proceeds go to the Sales Balance and are withdrawn by payout request; PayPal may add a fee",
    src: "dynadotPayout",
    quote: "Domain sale proceeds are deposited into your \"Sales Balance\" by default.",
  },
  dynadotBuyerFee: nv("dynadotMarket", "no buyer fee stated"),
  porkbunPayout: {
    value: "PayPal, or Porkbun account credit; paid every weekday once a sale is 15 days old",
    src: "porkbunMarketplaceTerms",
    quote: "We issue payouts every weekday for all verified commissions on sales that are 15 days old or older.",
  },
  nsNoMinimum: { value: "No minimums or listing fees", src: "nsMarketplace", quote: "No minimums or listing fees" },
  nsPayout: { value: "PayPal, Account Funds or Wire Transfer", src: "nsSellBlog", quote: "Secure payouts via either PayPal, Account Funds, or Wire Transfer." },
  nsBuyerFee: nv("nsBrokerBlog", "the blog states no escrow fees; no other buyer fee is stated"),
  nsPayoutTiming: {
    value: "PayPal, Account Funds or Wire Transfer; paid immediately or 7 days after payment receipt, depending on the sale's payment method",
    src: "nsMarketplace",
    quote: NS_PAYOUT,
  },
  nsPaymentPlans: { value: "Optional payment plans, with a configurable maximum length and minimum down payment", src: "nsMarketplace", quote: "Optionally offer payment plans with configurable maximum length and minimum down payment" },
  nsLandingPage: { value: "A free customizable for-sale landing page", src: "nsMarketplace", quote: "You can easily utilize a free customizable landing page for your domain sales." },
  nsCategoryListing: { value: "Free category listing", src: "nsMarketplace", quote: "Free category listing" },
  nsDirectProcessing: { value: "Orders handled directly by NameSilo, with no third-party payment processor", src: "nsMarketplace", quote: "No need to use a third-party for payment processing - all orders handled directly via NameSilo" },
  nsExpiredCost: {
    value: "Winning bid plus a 1-year renewal; bidding needs account funds for the bid plus the renewal; every auction has a maximum bid",
    src: "nsExpiredAuctions",
    quote: "If you win an auction, you are required to pay for the bid amount plus the renewal price for 1 year for the domain.",
  },
  nsReach: nv("nsSellBlog", "no NameSilo page we could read states partner distribution for Marketplace listings"),
  nsNoEscrowFee: { value: "Sellers pay 7.5% with no separate escrow fees", src: "nsBrokerBlog", quote: "On NameSilo Marketplace, sellers pay 7.5% commission with no separate escrow fees." },
  nsHowToBuy: {
    value: "Search the NameSilo Marketplace, look for a \"Submit Offer\" link on a parked page, or contact the registrant",
    src: "nsHowToBuy",
    quote: "If the domain is not listed in our Marketplace and does not load a web site with the ability to inquire about or buy the domain, then your only other option is to contact the registrant directly.",
  },
  flippa: nv("flippaPricing", "the pricing page covers online-business listings and states no domain fee"),
  godaddyAuctions: nv("godaddyAuctions", "HTTP 403 bot challenge"),
  escrowWhoPays: {
    value: "Buyer pays 100%, seller pays 100%, or each pays 50%, as the two agree",
    src: "escrowWhoPays",
    quote: "The Buyers and Sellers can agree to one of three payment options below: Buyer pays 100% Seller pays 100% Buyer and Seller each pays 50%",
  },
  nsOlderRange: {
    value: "between 3.0-7.5%",
    src: "nsSellBlog",
    quote: "(between 3.0-7.5%)",
  },
  afternicLtoTerm: { value: "Up to 60 months, chosen by the buyer; Buy It Now price $495 to $5,000,000", src: "afternicLeaseToOwn", quote: "Lease to Own allows buyers to purchase a domain name over a set term of up to 60 months. Buyers select the desired term length" },
  afternicLtoPrice: { value: "Buy It Now price between $495 and $5,000,000", src: "afternicLeaseToOwn", quote: "Place a Buy it Now price between $495 and $5,000,000 on domains within your Afternic portfolio." },
  afternicLtoBuyerFees: { value: "Buyer: the total cost of the domain plus applicable fees, split over the months chosen", src: "afternicLeaseToOwn", quote: "we automatically split the total cost of the domain (plus applicable fees) over the number of months selected." },
  afternicLtoSeller: { value: "Seller: standard commission, 5% off for 13–24 months, 10% for 25–36, 15% for 37–60", src: "afternicLeaseToOwn", quote: "Seller commission discount by term length: 2–12 months: no commission discount 13–24 months: 5% discount 25–36 months: 10% discount 37–60 months: 15% discount" },
  afternicLtoHolds: { value: "Locked while the buyer uses it; transferred to the buyer after the last payment", src: "afternicLeaseToOwn", quote: "buyers can immediately start using the domain during the lease period, but the domain remains in a locked state. After all of the payments are made, the domain is officially transferred to the buyer." },
  atomPlanTerm: { value: "Up to 6 months on some domains, up to 24 months or above on others", src: "atomPaymentPlan", quote: "Some domains offer payment plans up to a 6 month duration while others may offer extended payment options up to 24 months or above" },
  atomPlanFirst: { value: "First month's payment billed at setup", src: "atomPaymentPlan", quote: "As soon as you setup the payment plan, we will bill your credit card for the first month's payment." },
  atomPlanDown: { value: "Down payment where applicable, then monthly installments", src: "atomPaymentPlanTerms", quote: "You agree to pay the total purchase price for the domain through a down payment (if applicable) and monthly installments" },
  atomPlanFees: { value: "No additional charge in most cases; a small administrative fee may apply on plans of 12 months or longer; no early-payoff fee", src: "atomPaymentPlan", quote: "In most cases, there is no additional charge for monthly payments. However, if you choose an extended payment plan of 12 months or longer, a small administrative fee may apply." },
  atomPlanHolds: { value: "Atom: an Atom-managed account under Atom's sole custody until paid in full; the buyer can update DNS", src: "atomPaymentPlanTerms", quote: "we will place the domain in an Atom-managed registrar account and allow you to update its DNS settings. The domain will remain under Atom’s sole custody and control until the full purchase price is paid in full." },
  escrowHoldingTerm: { value: "3 months to 5 years", src: "escrowHolding", quote: "Domain holding service transactions have a term minimum of three months and a maximum of five years." },
  escrowHoldingFirst: { value: "First payment set in the holding agreement; released to the seller once the domain is locked in Escrow.com's account", src: "escrowHolding", quote: "When the domain(s) are received and locked in our account, the parties are notified and the first payment is released to the Seller" },
  escrowHoldingHolds: { value: "Escrow.com: the seller transfers the domain to Escrow.com's account", src: "escrowHolding", quote: "When we receive the first payment, Escrow.com prompts the Seller to transfer the domain(s) to our account." },
  sawPlanLines: {
    value: "Self brokerage: minimum payment-plan commission 15% of the sale price plus the domain transfer cost, or $250 plus that cost. Premium brokerage: minimum payment-plan commission $500",
    src: "sawFeeSchedule",
    quote: "Self Brokerage Services 9% of the purchase price or $75.00 whichever is higher. Minimum Payment Plan Commission 15% of the sale price plus cost of domain transfer or $250.00 plus cost of domain transfer. Premium Brokerage Services 15% of the sale price or $250.00 whichever is higher. *Minimum payment plan commission is $500.00.",
  },
  sawPlanSchedule: {
    value: "Size, number and schedule of payments set in the transaction record the buyer and seller agree",
    src: "sawTerms",
    quote: "The size, number of payments and schedule of such time-structured payment arrangement shall be established in the transaction record agreed to by the Buyer and Seller.",
  },
  sawPlanFirst: { value: "An initial payment; the seller then has ten business days to move the domain to the account Saw.com names", src: "sawTerms", quote: SAW_PLAN_TRANSFER },
  sawPlanHolds: {
    value: "Saw.com: a registrar account it controls, on the seller's behalf; the buyer is licensed to use the domain during the plan",
    src: "sawTerms",
    quote: "The Seller licenses the Buyer to use the domain name during the term hereof, and authorizes us to administer this license by maintaining the domain name on behalf of the Seller in a registrar account controlled by us.",
  },
  sawPlanDefault: { value: "A payment more than 15 calendar days late puts the buyer in default: the domain goes back to the seller and earlier payments are not refunded", src: "sawTerms", quote: SAW_PLAN_DEFAULT },
  sawPlanEarly: { value: "The buyer can pay off the remaining balance at any time", src: "sawTerms", quote: "the total remaining balance of which may be paid in full at any time by the Buyer prior to expiration of the Term specified in the transaction record." },
  sawFundsHeld: { value: "Saw.com: the buyer pays Saw.com, which notifies the owner that the funds are secured", src: "sawFaq", quote: "Once we receive your payment, we immediately notify the domain owner that funds are secured." },
  sawEscrowPartners: { value: "or the deal closes through Escrow.com or Escrow.domains", src: "sawFaq", quote: "We work with Escrow. Domains and Escrow.com who are both insured and bonded escrow companies based in the United States." },
  sawTimeline: { value: "Most professional acquisitions take about one to four weeks", src: "sawBuyDomain", quote: SAW_TIMELINE },
  sawConfidential: { value: "Brokers contact the owner as Saw.com representing a client, without your name", src: "sawBuyDomain", quote: "Brokers typically contact the owner as SAW.com representing a client, which helps protect brand strategy and reduces the risk of price inflation based on the buyer’s identity." },
  sawTxFees: { value: "Prices are not inclusive of bank, processing, currency risk or other transaction fees", src: "sawFeeSchedule", quote: "All prices are not inclusive of bank, processing, currency risk or other transaction fees." },
  escrowFundsHeld: { value: "Escrow.com: the buyer pays Escrow.com, which releases the funds once the transfer is verified or the inspection period ends", src: "escrowHowItWorks", quote: "When Escrow.com can verify the domain has been transferred to the Buyer or the inspection period has ended, Escrow.com releases the funds to the Seller from the escrow account." },
  escrowTimeline: { value: "Most transactions complete within 1 to 20 business days", src: "escrowDuration", quote: "While most transactions are completed within 1 to 20 business days" },
  sedoFundsHeld: { value: "Sedo: the buyer pays into Sedo's account; funds go to the seller, less commission, once new ownership is confirmed", src: "sedoTransferHelp", quote: "1. The buyer makes payment to Sedo’s account. 2. The buyer initiates the transfer request. 3. The seller accepts the transfer request. 4. New ownership of the domain is confirmed. 5. Funds are issued to the seller, less any commission fees." },
  sedoBrokerFunds: { value: "Sedo facilitates the transfer of the funds and of the domain", src: "sedoBrokerTransfer", quote: SEDO_BROKER_TRANSFER },
  sedoTransferIncluded: { value: "Transfer Service included at no charge", src: "sedoPriceList", quote: "Our Transfer Services are included at no charge." },
  afternicFundsHeld: { value: "Buyer completes payment; with Fast Transfer the domain moves and the seller's payout is released", src: "afternicFastTransfer", quote: "You get paid faster as soon as the buyer completes payment, the domain transfers immediately and your payout is released." },
  afternicTimeline: { value: "Fast Transfer: the domain moves to the buyer instantly", src: "afternicFastTransfer", quote: "When a domain with Fast Transfer enabled is sold, the domain is transferred to the buyer instantly." },
  atomFundsHeld: { value: "Atom verifies the buyer's payment, then transfers the domain", src: "atomTransfer", quote: "After verifying your payment, the domain is typically transferred into your Atom managed registrar account within a few hours." },
  atomTimeline: { value: "Typically within a few hours of the payment being verified", src: "atomTransfer", quote: "After verifying your payment, the domain is typically transferred into your Atom managed registrar account within a few hours." },
  atomBrokerFunds: { value: "Atom handles negotiation, escrow, payment and transfer", src: "atomBroker", quote: "Negotiation, escrow, payment, and transfer — all handled in one place." },
  atomBrokerTimeline: { value: "Most deals take two to eight weeks", src: "atomBroker", quote: "Most deals take two to eight weeks." },
  brannansFunds: { value: "Escrow.com: Brannans closes through Escrow.com", src: "brannansBuy", quote: "We find the owner, make contact anonymously, negotiate the price, and close through Escrow.com." },
  brannansTimeline: { value: "Typically two to six weeks from first contact to closing", src: "brannansBuy", quote: "The process typically takes two to six weeks from first contact to closing." },
  // Broker answers (29 December 2026): buyer-broker terms, each in the broker's own words.
  atomNothingMore: { value: "if Atom does not land the domain, nothing more is owed", src: "atomBroker", quote: "If we land the domain, we charge 10% on top. If we don't land it, you don't pay anything more." },
  brannansDeposit: { value: "deposit to begin the acquisition, which assigns a dedicated domain name advisor", src: "brannansBuy", quote: "I understand this is a $69.99 deposit to begin the acquisition process. We will assign a dedicated domain name advisor" },
  dynadotAnon: { value: "Your identity stays anonymous unless you choose otherwise", src: "dynadotBuyBroker", quote: "Your identity will remain anonymous unless you specify otherwise." },
  moNoUpfront: { value: "None: no upfront costs, and you pay only if the acquisition succeeds", src: "mediaOptionsBuy", quote: "Zero risk, no upfront costs, and only pay for success!" },
  moFeesVary: { value: "fees may vary, and MediaOptions tailors its service and commission structure to each client", src: "mediaOptionsBuy", quote: "Every acquisition is unique; while fees may vary, we always put forth 110% effort. Our fee for a successful sale is typically 10% of the final acquisition price, with a minimum of $2,500. Often clients request a more incentivized approach to domain buying, and we also have several options for this type of service. Every client has a different set of needs; we will custom-tailor our service and commission structure" },
  moTimeline: { value: "Acquiring the domain within 2-8 weeks is possible", src: "mediaOptionsBuy", quote: "Acquiring the desired domain name within 2-8 weeks is possible." },
  moContract: { value: "its domain broker sales contracts are free to use", src: "mediaOptionsBuy", quote: "Protect yourself by leveraging our domain broker sales contracts for free." },
  moEscrow: { value: "Escrow transaction through a partner such as Escrow.com", src: "mediaOptionsBuy", quote: "Once both parties have signed the agreement, we will initiate an Escrow transaction using a trusted partner, such as Escrow.com" },
  sedoBrokerFee: {
    value: "$99 one-time fee when Sedo accepts the request, non-refundable even if no deal is reached; submitting a request is free",
    src: "sedoBrokerService",
    quote: "$99: One-time, non-refundable fee upon acceptance of your request 20% commission: Only upon successful domain brokerage Submitting a request is free. Fees only apply once we accept your request.",
  },
  sedoAnon: { value: "You remain anonymous throughout negotiations", src: "sedoBrokerService", quote: "You remain anonymous throughout negotiations." },
  sawBuyerInitial: {
    value: "the terms describe an initial payment to review the name, research its availability and agree a budget",
    src: "sawTerms",
    quote: "we charge an initial payment to review your requested domain name, research its availability, and to consult with you on what we believe may be an appropriate budget for purchasing the domain name.",
  },
  sawBuyerTerm: { value: "120 days or until you have the domain, then monthly holdover periods; you can stop after the 120 days or at any time in a holdover month", src: "sawTerms", quote: SAW_BUYER_TERM },
  sawBuyerTail: {
    value: "commission stays owed for six months after Saw.com's last communication on your behalf",
    src: "sawTerms",
    quote: "Your obligation to pay our commission shall last for six months from the date of our last communication made on your behalf to purchase the domain name(s)",
  },
  sawBuyerAuthorized: {
    value: "owed if a seller agrees at a price you authorized, whether or not you go ahead",
    src: "sawTerms",
    quote: "In the event we reach agreement with a seller at a price you have authorized us to accept or advance on your behalf, you will pay us a commission stated in our Fee Schedule, or as we have otherwise agreed, whether or not you proceed with the purchase.",
  },
  sawBuyerApprove: { value: "you approve any final purchase agreement", src: "sawTerms", quote: "You will have the right to approve any final agreement to purchase the domain name on such terms as we have negotiated with the seller." },
  sawBuyerPlan: { value: "on a payment plan the whole commission can be due in the first payment", src: "sawTerms", quote: "and in its entirety in initial payment of any time-structured transaction." },
  sawBuyerConflict: { value: "Saw.com tells you if it already represents the owner or has an interest in the name", src: "sawTerms", quote: "In the event that your selected domain name is one for which we already represent the owner or in which we have any interest, we will inform you of those facts." },
  // Saw.com head-to-heads (29 December 2026): Saw.com's free appraisal (site source, as data/blog-facts.json sources.sawAppraisals) and
  // Brannans' anonymous contact and escrow fees, from the brannansBuy page already in the store.
  sawAppraisal: {
    value: "Free appraisal from Saw.com's own valuation model, with the reasons listed next to the value",
    src: "sawAppraisals",
    quote: "The number comes from SAW.com's own valuation model, which looks at the extension, how many extensions the keyword is registered in, monthly search volume, keyword rank, registration age and registrar, and lists the reasons next to the value.",
  },
  brannansAnon: { value: "Brannans finds the owner and makes contact anonymously", src: "brannansBuy", quote: "We find the owner, make contact anonymously, negotiate the price, and close through Escrow.com." },
  brannansEscrowFees: { value: "the buyer pays Escrow.com's fees on top", src: "brannansBuy", quote: BRANNANS },
  // What Saw.com's buyer fee pays for (29 December 2026), in Saw.com's own words (site source 67e3e18, buy-domain-page.js,
  // faq/+page.js, about/+page.js). sawRepresentation is from the FAQ's Seller Brokerage list; sawBuyerManage from its Buyer Brokerage list.
  sawManagesAll: {
    value: "Saw.com's brokers manage the entire acquisition, from ownership research through confidential negotiation and secure transfer",
    src: "sawBuyDomain",
    quote: "From ownership research through confidential negotiation and secure transfer, our brokers manage the entire acquisition process.",
  },
  sawBrokerNegotiates: { value: "the broker manages communications, offer strategy, counteroffers and commercial terms", src: "sawBuyDomain", quote: "Your broker manages communications, offer strategy, counteroffers, and commercial terms." },
  sawValuation: { value: "valuation guidance and negotiation strategy", src: "sawBuyDomain", quote: "Valuation guidance and negotiation strategy" },
  sawEscrowCoord: { value: "transaction coordination through escrow and secure transfer", src: "sawBuyDomain", quote: "Transaction coordination through escrow and secure transfer" },
  sawMultilingual: { value: "dedicated brokers with multilingual coverage", src: "sawBuyDomain", quote: "Dedicated brokers with multilingual coverage" },
  sawLanguages: { value: "its brokers speak English, Spanish, Chinese, Russian and more", src: "sawAbout", quote: "We speak English, Spanish, Chinese, Russian, and more." },
  sawBuyerManage: { value: "Saw.com manages the entire process, from first contact to safe transfer of ownership", src: "sawFaq", quote: "We manage the entire process, from first contact to safe transfer of ownership, giving you peace of mind." },
  sawRepresentation: {
    value: "its brokers manage negotiations and communications so you can avoid lowball offers and wasted time",
    src: "sawFaq",
    quote: "Our brokers manage negotiations and communications so you can avoid lowball offers and wasted time.",
  },
  // Seller side and payment methods (29 December 2026), from the same FAQ in Saw.com's site source (67e3e18, src/routes/faq/+page.js):
  // "More about the Saw.com Marketplace", the Seller Brokerage list under "Saw.com Company Brokerage Services", and
  // "What payment methods do you accept?" (the list continues "upon request: Escrow.com, Escrow.domains, Paypal").
  sawSelfOrRep: {
    value: "owners on its marketplace can engage its brokerage for representation or manage the sale on its platform themselves",
    src: "sawFaq",
    quote: "Domain Owners using our marketplace can engage our Domain Brokerage for representation or to manage transactions using our platform independently.",
  },
  sawSellNetwork: { value: "its brokers connect the name with Saw.com's global buyer network and position it in the market", src: "sawFaq", quote: "We connect your domain with our extensive global buyer network and position it effectively in the market." },
  sawSellOutreach: {
    value: "they qualify inquiries, present serious offers and, for select premium names, run targeted outreach to likely buyers",
    src: "sawFaq",
    quote: "We qualify inquiries, present serious offers, and, for select premium names, conduct targeted outreach to likely buyers.",
  },
  sawPayMethods: {
    value: "Visa, Mastercard, Amex, Apple Pay, Amazon Pay, Alipay, Cash App, ACH, wire, regional payment methods, crypto and Wise, with Escrow.com, Escrow.domains or PayPal on request",
    src: "sawFaq",
    quote: "Visa, Mastercard, Amex, Apple Pay, Amazon Pay, Alipay, Cashapp, ACH, Wire, regional forms of payment, Crypto, Wise, and upon request",
  },
  sawResearch: { value: "Saw.com can research ownership and begin outreach without disclosing your identity", src: "sawBuyDomain", quote: "Yes. SAW.com can research ownership and begin outreach without disclosing your identity when confidentiality is appropriate." },
  sawSellerWarranty: {
    value: "A seller listing with Saw.com warrants it is the registrant or the registrant's authorized representative, with sole authority to transfer the name",
    src: "sawTerms",
    quote: "you represent and warrant to Saw.com and to the buyer (a) you are the registrant of the domain name or an authorized representative of the registrant, in good standing with no liens, obligations, or renewal payments outstanding in relation to the domain name, (b) you have sole and unencumbered authority to transfer the domain name",
  },
  sawSellerControl: {
    value: "Within five business days of listing, the seller points the name to Saw.com by a link, by setting Saw.com's nameservers or by adding a unique TXT record to its DNS; a name that loses these verification mechanisms may be de-listed",
    src: "sawTerms",
    quote: "You shall point your listed domain name(s) to our landing page within five business days after adding it to your account by (a) using a specified link to be placed on a parked or third party page upon approval of Saw.com, (b) setting the nameservers to ns1.sawsells.com and ns2.sawsells.com, or (c) adding your unique TXT Files found within your account to the DNS settings for the domain name(s). Failure to maintain these verification mechanisms may result in de-listing of your domain(s).",
  },
  sawFundsMove: {
    value: "Saw.com tells the owner the funds are secured, the domain moves into Saw.com's account, then Saw.com transfers it to the buyer",
    src: "sawFaq",
    quote: "Once we receive your payment, we immediately notify the domain owner that funds are secured. After the domain has safely moved into our account, we transfer it to you as quickly as possible.",
  },
  escrowConfirmOwner: {
    value: "Before the transfer, the buyer confirms the seller owns the domain and runs lien and trademark searches; Escrow.com leaves these to the buyer (some registrars offer them)",
    src: "escrowConsiderations",
    quote: ESCROW_CONSIDERATIONS,
  },
  escrowVerifyAfter: { value: "After the transfer, the buyer checks the registrant data shows them as the owner before releasing payment", src: "escrowConsiderations", quote: ESCROW_CONSIDERATIONS },
  icannRdapRequired: {
    value: "Every gTLD registry and registrar must provide RDAP; WHOIS has not been required since 28 January 2025, except for .com, .name and .post",
    src: "icannRdapPage",
    quote: ICANN_RDAP,
  },
  icannPublished: {
    value: "The record must show the registrar, the creation and expiry dates and the domain status codes",
    src: "icannRegDataPolicy",
    quote: "In responses to RDDS queries, Registrar and Registry Operator MUST Publish the following data elements: 9.1.1.1. Domain Name 9.1.1.2. Registrar URL 9.1.1.3. Creation Date 9.1.1.4. Registry Expiry Date (exception: Registrar MAY Publish) 9.1.1.5. Registrar Registration Expiration Date (exception: Registry Operator MAY Publish) 9.1.1.6. Registrar 9.1.1.7. Registrar IANA ID 9.1.1.8. Registrar Abuse Contact Email 9.1.1.9. Registrar Abuse Contact Phone 9.1.1.10. Domain Status(es)",
  },
  icannRedacted: {
    value: "Where redaction applies, the registrant's name, street, postal code and phone are left out of the record and marked as redacted",
    src: "icannRegDataPolicy",
    quote: "Registry Operator and Registrar (a) MUST NOT include the value of the data element in the RDDS output and (b) MUST indicate that the value is redacted. 9.2.2.1. Where Registry Operator or Registrar applies the requirements in Section 9.2.1, it MUST Redact the values for the following data elements subject to the exceptions outlined in the following subsections: 9.2.2.1.1. Registry Domain ID 9.2.2.1.2. Registry Registrant ID 9.2.2.1.3. Registrant Name 9.2.2.1.4. Registrant Street 9.2.2.1.5. Registrant Postal Code 9.2.2.1.6. Registrant Phone",
  },
  icannTransferLock: {
    value: "The clientTransferProhibited status makes the registry reject transfer requests until the registrar removes it",
    src: "icannEppCodes",
    quote: "This status code tells your domain's registry to reject requests to transfer the domain from your current registrar to another. This status indicates that it is not possible to transfer the domain name registration, which will help prevent unauthorized transfers resulting from hijacking and/or fraud. If you do want to transfer your domain, you must first contact your registrar and request that they remove this status code.",
  },
  icannAuthInfo: {
    value: "The registrar gives the unique AuthInfo code to the registered name holder, within 5 calendar days of the request where there is no self-service",
    src: "icannTransferPolicy",
    quote: ICANN_AUTHINFO,
  },
  googleExpiredAbuse: {
    value: "Buying an expired domain mainly to rank low-value content on its old reputation is expired domain abuse",
    src: "googleSpam",
    quote: "Expired domain abuse is where an expired domain name is purchased and repurposed primarily to manipulate search rankings by hosting content that provides little to no value to users.",
  },
  // GoDaddy's Domain Broker Service, in GoDaddy's own words (rendered-page capture, 29 December 2026).
  godaddyAnon: {
    value: "GoDaddy keeps your identity anonymous so your plans are not revealed, then transfers the domain discreetly once the deal is done",
    src: "godaddyBrokerService",
    quote: "We keep your identity anonymous ensuring you won’t overpay and your plans won’t be revealed. Once the deal is done, we discreetly and securely transfer the domain.",
  },
  godaddyDedicated: {
    value: "a dedicated broker helps you set a strategy and budget to try to acquire the domain",
    src: "godaddyBrokerService",
    quote: "You get a dedicated domain broker. When you purchase the service, a dedicated broker will help you formulate a strategy and budget to try to acquire your domain.",
  },
  godaddyNegotiates: {
    value: "the broker negotiates from the minimum price you choose up to your maximum offer",
    src: "godaddyBrokerService",
    quote: "your domain name broker will negotiate prices, starting with the minimum price you chose and working up to your maximum offer.",
  },
  godaddyOffer: { value: "an offer stays valid for up to 10 business days and cannot be cancelled unless you accept a counteroffer from the seller", src: "godaddyBrokerService", quote: GD_OFFER },
  godaddyNoGuarantee: { value: "GoDaddy does not guarantee the acquisition; a personal broker dedicates up to 30 days to mediate a sale with the owner", src: "godaddyBrokerService", quote: GD_GUARANTEE },
  godaddyCloses: { value: "the broker closes the claim after 30 days or once the owner decides not to sell", src: "godaddyBrokerService", quote: GD_CLOSE },
  godaddyFeeKept: { value: "non-refundable and non-transferable, and kept if the domain is not acquired", src: "godaddyBrokerService", quote: GD_CLOSE },
  godaddyDeposit: {
    value: "the buyer deposits the agreed price and GoDaddy's broker premium within five business days of a committed sale",
    src: "godaddyBrokerAgreement",
    quote: "As a Buyer, You are required to deposit the mutually agreed-upon price and Buyer's broker premium, as established by GoDaddy, as soon as practical after you and the Seller reach an agreement, but in no event later than five (5) business days after a Committed Sale.",
  },
  godaddyRelease: { value: "GoDaddy releases the domain once the funds are verified", src: "godaddyBrokerAgreement", quote: "GoDaddy will not release the domain name to Buyer until receipt of confirmation that the funds have been verified." },
  godaddyNotEscrow: { value: "its agreement says GoDaddy is not an escrow agent", src: "godaddyBrokerAgreement", quote: "GoDaddy is not an escrow agent." },
  spaceshipAnyRegistrar: {
    value: "Domains from any registrar can be sold on SellerHub with no additional fees",
    src: "spaceshipSellerHub",
    quote: "You can sell domains from any registrar on our domain selling platform, with no additional fees.",
  },
  moSellerNoUpfront: { value: "None: you pay nothing unless the sale succeeds", src: "mediaOptionsSell", quote: "That means you pay nothing unless we are successful." },
  dynadotNoListingFee: { value: "No listing fee", src: "dynadotOpenMarketplace", quote: "Commission is 10% of the sale price; there's no listing fee." },
  // Answers batch 3 (30 December 2026): Spaceship's Lease-to-Own terms (rendered capture, section 10).
  spaceshipLtoFees: {
    value: "Installment pricing and any fees shown at checkout; no added administrative fees during the term",
    src: "spaceshipLtoTerms",
    quote: "All installment pricing, along with any applicable fees, must be fully disclosed to the Buyer upfront at checkout. No undisclosed or additional administrative fees may be applied during the Lease-to-Own term.",
  },
  spaceshipLtoEarly: { value: "Any time, with no additional fees", src: "spaceshipLtoTerms", quote: "Buyers may pay the remaining balance at any time with no additional fees." },
  spaceshipLtoDefault: {
    value: "7 days to cure; after that the buyer loses the domain and payments made are not refunded",
    src: "spaceshipLtoTerms",
    quote: "The Buyer shall have seven (7) days to cure the missed payment (“Grace Period”). ... Upon default, the Buyer will lose all rights and access to the LTO Domain. No refunds shall be issued for payments already made.",
  },
  spaceshipLtoSellerFees: { value: "The seller covers renewal and transfer fees during the plan", src: "spaceshipLtoTerms", quote: "The Seller is responsible for covering domain renewal and transfer fees related to Lease-to-Own domains." },
  spaceshipLtoHolds: {
    value: "Spaceship holds the domain in a custodial account; the buyer can manage DNS and gets ownership after the last payment or early payoff",
    src: "spaceshipLtoTerms",
    quote: "Spaceship Holding Account: A secure custodial account in which the LTO Domain is placed and safeguarded by Spaceship during the LTO Term. ... Configure and update DNS settings, including nameservers and records. ... Upon full completion of the LTO Term or early payoff, Spaceship shall transfer registrant ownership of the domain to the Buyer",
  },
  atomPlanEarly: { value: "Any time, with no early-payoff fee", src: "atomPaymentPlan", quote: "You may pay off your remaining balance at any time, with no additional fees for early payoff." },
  atomPlanMissed: { value: "10 days to fix a failed payment; then the plan is cancelled and earlier payments are forfeited", src: "atomPaymentPlanTerms", quote: "If a payment fails you have 10 days to fix it, or the plan is cancelled and earlier payments are forfeited." },
  // Answers batch 4 (31 December 2026): timelines, offers and buyer privacy, in each company's own words.
  icannNack: { value: "The registry completes the transfer unless the current registrar rejects it within 5 calendar days", src: "icannTransferPolicy4", quote: ICANN_NACK },
  icannAuthInfo4: { value: "The registrar must give you the AuthInfo code within 5 calendar days of your request", src: "icannRegistrantFaq4", quote: "Your registrar must provide you with the AuthInfo code within five (5) calendar days of your request." },
  icannCorOneDay: { value: "The registrar processes a change of registrant within 1 day of the confirmations", src: "icannTransferPolicy4", quote: "1.5 Process the Change of Registrant within one (1) day of obtaining the confirmations described above;" },
  icannCorLock: {
    value: "After a change of registrant the registrar must lock the name against registrar transfers for 60 days, unless the holder opted out before the change",
    src: "icannTransferPolicy4",
    quote: "The Registrar must impose a 60-day inter-registrar transfer lock ... the Registrar may allow the Registered Name Holder to opt out of the 60-day inter-registrar transfer lock prior to any Change of Registrant request",
  },
  icannNewRegLock: {
    value: "A registrar may refuse a registrar transfer within 60 days of the first registration or of a previous transfer",
    src: "icannRegistrantFaq4",
    quote: `${ICANN_REGISTRANT_60} ... Registrars also have the option of denying a transfer request within 60 days from when you last transferred the domain name to a different registrar.`,
  },
  icannTransferFirst: { value: "ICANN suggests completing a registrar transfer before changing the contact details", src: "icannRegistrantFaq4", quote: "If your ultimate goal is to transfer the domain name, you may want to consider completing the transfer process before changing your contact information." },
  icannOrgPublished: {
    value: "A company entered as the Registrant Organization becomes the registered name holder and is published only if the holder agrees",
    src: "icannRegData4",
    quote: "6.6.1. The Registrant Organization will be published in RDDS if the Registered Name Holder agrees to the publication of the value; and 6.6.2. The Registrant Organization will be considered the Registered Name Holder.",
  },
  icannDrop4: {
    value: "A deleted name has a 30-day redemption period, then 5 days of PendingDelete before anyone can register it",
    src: "icannRenewalFaq4",
    quote: ICANN_RGP,
  },
  escrowTimeline4: { value: "Most transactions complete within 1 to 20 business days", src: "escrowDuration4", quote: "While most transactions are completed within 1 to 20 business days" },
  escrowPayment4: { value: "Wire payments take 1 to 5 business days to process; card and PayPal payments one business day", src: "escrowDuration4", quote: ESCROW_PAYMENT_TIMES },
  escrowInspection4: { value: "An inspection period of 1 to 30 days, chosen by buyer and seller", src: "escrowDuration4", quote: ESCROW_INSPECTION },
  escrowVerify3000: {
    value: "Above $3,000 every party completes an individual or company account verification",
    src: "escrowDuration4",
    quote: "for transactions over $3,000, all users of the transaction will need to complete an individual or company account verification.",
  },
  escrowSteps4: {
    value: "Escrow.com secures the payment, then tells the seller to transfer; the inspection period starts once the buyer has the domain",
    src: "escrowHowItWorks4",
    quote: "Once Escrow.com verifies and secures the payment, the seller is instructed to transfer the domain name. ... When the buyer indicates they have possession of the domain or Escrow.com confirms receipt through WHO.IS, the inspection period begins.",
  },
  escrowNoTransfer4: {
    value: "If the seller does not start the transfer within 10 days, the buyer can ask to cancel; the funds come back minus the escrow fee",
    src: "escrowNoTransfer4",
    quote: "If the Seller does not initiate the transfer within 10 days, the buyer can request a cancellation by sending an email to support@escrow.com . After the transaction is canceled, the funds will be returned to the Buyer, minus the entire escrow fee.",
  },
  escrowBrokerViews: {
    value: "A broker can set the deal up as transparent to either side, to both, or confidential; the seller sees the buyer's name, email, address and phone once payment is approved",
    src: "escrowBrokerPrivacy4",
    quote: "We offer multiple ways to set up the Broker transaction: transparent to Buyer, transparent to Seller, transparent to Buyer and Seller, or confidential. The Seller will see the Buyer's contact information (name, email, physical address, and primary phone) once payment has been approved.",
  },
  escrowAnonUntilFunds: {
    value: "Where the broker restricts information, buyer and seller can stay anonymous until Escrow.com secures the buyer's funds",
    src: "escrowInstructions4",
    quote: "In the event the Broker restricts any information, the Buyer and Seller information may remain anonymous until such time as Escrow.com secures the Buyer’s funds.",
  },
  escrowBuyerProfile: { value: "The seller transfers the domain using the details in the buyer's profile", src: "escrowInstructions4", quote: "Seller shall transfer a Domain Name(s) to Buyer based upon information provided in Buyer's profile." },
  sedoPublic: {
    value: "Buyer and seller details are never made public; the domain and price are published unless you ask for privacy during the transfer",
    src: "sedoPublicity",
    quote: SEDO_PUBLIC,
  },
  sedoNegotiated: { value: "The price is set by buyer and seller through negotiation; the buyer pays the agreed price and the seller pays the commission", src: "sedoBuyerCost4", quote: "Sedo requires you to pay the agreed purchase price and nothing more. The sales commission fee is covered by the seller. The purchase price of the domain is determined by the buyer and seller through the negotiations." },
  sedoTransferSteps: {
    value: "The buyer pays Sedo, starts the transfer, the seller accepts it, ownership is confirmed and the seller is paid; a transfer specialist is assigned",
    src: "sedoTransferHelp4",
    quote: "1. The buyer makes payment to Sedo’s account. 2. The buyer initiates the transfer request. 3. The seller accepts the transfer request. 4. New ownership of the domain is confirmed. 5. Funds are issued to the seller, less any commission fees. You will be assigned a transfer specialist",
  },
  afternicInstant4: { value: "Fast Transfer: the domain moves to the buyer instantly after payment", src: "afternicFastTransfer4", quote: "When a domain with Fast Transfer enabled is sold, the domain is transferred to the buyer instantly." },
  afternicFtRules: { value: "Fast Transfer needs a name registered 60 days or longer, not within 30 days of expiry and not under a 60-day lock", src: "afternicFastTransfer4", quote: AFTERNIC_FT_RULES },
  afternicStandardManual: {
    value: "Other listings are transferred by the seller by hand, and payment is released once the transfer completes",
    src: "afternicFastTransfer4",
    quote: "sales require manual fulfillment on your part to complete the transfer. ... Payment is released once the domain is successfully transferred to the buyer.",
  },
  atomTransfer4: {
    value: "Typically within a few hours of the payment being verified, sometimes longer depending on the current registrar",
    src: "atomTransfer4",
    quote: "After verifying your payment, the domain is typically transferred into your Atom managed registrar account within a few hours. In some cases, it may take slightly longer depending on the domain’s current registrar.",
  },
  atomOfferFloor: { value: "An offer must clear the seller's minimum, typically 70% or more of the target price", src: "atomOffers", quote: ATOM_OFFER_FLOOR },
  atomCounter: { value: "The seller accepts, rejects or counters; the buyer can accept or reject the counteroffer", src: "atomOffers", quote: ATOM_COUNTER },
  atomPriceDeadline: { value: "On a Request Price listing the seller quotes a price and can set a deadline on it, such as 24 or 48 hours", src: "atomOffers", quote: "You can provide a price by responding to the Price Request from your offer center. You will also be able to set a deadline for the price (e.g. 24 hours, 48 hours etc)." },
  atomPremiumNegotiates: { value: "On Premium listings Atom's team assists with the negotiation", src: "atomOffers", quote: "For Premium listings, Atom team will assist with any negotiations with the buyer." },
  atomBuyerContact: {
    value: "On Standard listings the seller may see the buyer's contact details if the buyer allowed sharing them",
    src: "atomOffers",
    quote: "For Standard Listings, you may be able to see buyer's contact information in the offer center as long as they have allowed that information to be shared with the seller.",
  },
  atomBrokerTimeline4: { value: "Most deals take two to eight weeks, depending on how quickly the owner replies and how much back-and-forth there is", src: "atomBroker4", quote: "Most deals take two to eight weeks. It depends on whether the owner replies quickly, how much back-and-forth is involved, and any legal stuff." },
  atomBrokerAnon: {
    value: "Atom reaches out as the broker and the owner only sees Atom; you can stay anonymous or reveal yourself later",
    src: "atomBroker4",
    quote: "Not unless you want them to. We reach out as the broker, not as you. The owner only sees us. You can stay anonymous through the whole deal — or reveal yourself at the right moment, your call.",
  },
  atomBrokerResearch: {
    value: "Atom researches what is selling in the name's category and what buyers are paying, and plans how to open and answer pushback",
    src: "atomBroker4",
    quote: "What's selling in your category, and what buyers are paying right now. A plan for the conversation How to open, what to say, and what to do if they push back.",
  },
  brannansTimeline4: { value: "Typically two to six weeks from first contact to closing", src: "brannansBuy4", quote: "The process typically takes two to six weeks from first contact to closing." },
  brannansTransferDays: { value: "Once terms are agreed, the transfer usually takes 5 to 10 business days", src: "brannansBuy4", quote: "The actual transfer process, once terms are agreed upon, usually takes 5-10 business days." },
  brannansAnon4: { value: "Your name, company and budget stay out of the conversation with the owner", src: "brannansBuy4", quote: "Your name, your company, and your budget stay out of the conversation entirely." },
  brannansComps: { value: "Brannans negotiates using comparable sales data", src: "brannansBuy4", quote: "We negotiate the price using comparable sales data and market knowledge built over 20+ years." },
  brannansInflate: { value: "owners who know who is interested may inflate prices", src: "brannansBuy4", quote: "This anonymity is crucial because if owners know who's interested, they may inflate prices." },
  moTimeline4: { value: "Acquiring the domain within 2-8 weeks is possible", src: "mediaOptionsBuy4", quote: "Acquiring the desired domain name within 2-8 weeks is possible." },
  moAnon4: { value: "Your identity stays anonymous through the negotiation and the closing", src: "mediaOptionsBuy4", quote: "Your identity will remain anonymous and private throughout the negotiation process and the transaction’s closing." },
  moWhoisPrivacy: {
    value: "The transfer is set up with Whois privacy at your registrar, so your identity stays protected after the purchase",
    src: "mediaOptionsBuy4",
    quote: "A domain broker service ensures a private, seamless domain transaction and transfer process with Whois privacy service enabled to your domain registration company account. This continues the protection of your identity as the buyer after the purchase and transfer.",
  },
  moOwnerInfo: { value: "the owner should not learn things like how much capital your company raised or its revenue", src: "mediaOptionsBuy4", quote: "It is essential that the domain owner does not have valuable information about your company, such as how much capital you raised or your revenue." },
  moOwnerResearch: { value: "MediaOptions researches the owner to judge how likely they are to sell", src: "mediaOptionsBuy4", quote: "Research the owner to understand the risk/opportunity for them to sell." },
  dynadotBackorderWait: { value: "Usually 65-75 days from the day the domain expires, and no drop is guaranteed", src: "dynadotBackorder", quote: "Yes, but no drop is guaranteed. ... A backorder is a waiting game, and the wait usually runs between 65-75 days from the day a domain expires." },
  dynadotBackorderFree: { value: "Placing a backorder is free; you pay only if the name is caught", src: "dynadotBackorder", quote: "Placing a backorder request is free. You only pay if we successfully catch the domain." },
  dynadotCorporate: {
    value: "sellers tend to raise prices if they know a major corporation is interested",
    src: "dynadotWhyBroker",
    quote: "Large companies often utilize domain brokerage services to maintain anonymity. Sellers tend to raise prices if they know a major corporation is interested.",
  },
  // Saw.com, from its site source at commit 67e3e18 (SAW_SOURCE_CHECKED): src/lib/semantic/pages/buy-domain-page.js, FAQ answers.
  sawTiming: { value: "Straightforward deals can complete in a few days; most professional acquisitions take about one to four weeks, and locating a private owner can take longer", src: "sawBuyDomain", quote: SAW_TIMING },
  sawDisclosureLater: {
    value: "buyer identity often stays confidential through outreach and negotiation, with disclosure later only when the transaction, escrow provider or transfer requires it",
    src: "sawBuyDomain",
    quote: "In many acquisitions, buyer identity remains confidential during outreach and negotiation. Disclosure can be introduced later when required by the transaction, escrow provider, or transfer process.",
  },
  sawDirectContact: { value: "direct contact can reveal buyer identity or strategy and may weaken negotiating position", src: "sawBuyDomain", quote: "Direct contact can reveal buyer identity or strategy and may weaken negotiating position." },
  sawValueGuidance: { value: "its brokers provide acquisition strategy and valuation guidance during outreach and negotiation", src: "sawBuyDomain", quote: "SAW.com brokers provide acquisition strategy and valuation guidance during outreach and negotiation." },
  // Answers batch 5 (1 January 2027): selling, valuing and broker services, in each company's own words.
  afternicBuyNow5: { value: "Afternic says a Buy it Now price can increase the chance of selling by up to 65%", src: "afternicSell5", quote: "Our data shows that setting a Buy it Now price can increase your chances of selling by up to 65%." },
  afternicManual5: {
    value: "Without Fast Transfer the seller completes the transfer by hand, and payment is released once the domain reaches the buyer",
    src: "afternicFastTransfer5",
    quote: "sales require manual fulfillment on your part to complete the transfer. ... Payment is released once the domain is successfully transferred to the buyer.",
  },
  afternicFtFaster5: { value: "Fast Transfer gets the seller paid quicker, with a faster closing than the Standard Network", src: "afternicFastTransfer5", quote: "Get paid quicker with a faster closing time compared with the standard network" },
  afternicLtoPayouts5: { value: "Lease to Own payouts reach the seller on a regular monthly schedule", src: "afternicLto5", quote: "Recurring Revenue: Payouts to sellers occur on a regular, monthly schedule." },
  afternicLtoLocked5: {
    value: "the buyer can use the name during the lease while it stays locked, and it transfers to the buyer after the last payment",
    src: "afternicLto5",
    quote: "With the Lease to Own option, buyers can immediately start using the domain during the lease period, but the domain remains in a locked state. After all of the payments are made, the domain is officially transferred to the buyer.",
  },
  afternicBrokers5: {
    value: "Afternic's brokers negotiate for sellers, and for buyers who want a listed or owned name",
    src: "afternicBroker5",
    quote: "Have our brokers negotiate on your behalf. ... Let our expert brokers negotiate with the owner and guide you through the purchase process as well.",
  },
  sedoFreeListing5: {
    value: "Listing is free; Sedo charges a commission when the name sells, with funds transfer and transfer help included",
    src: "sedoCost5",
    quote: "Creating an account and listing a domain for sale on Sedo's marketplace is completely free. Should you sell a domain through Sedo's standard marketplace, you will be assessed a commission fee (a minimum fee applies, based on the extension of the domain). Transfer of funds and assistance with the transfer of the domain are included at no additional charge.",
  },
  sedoPaid5: {
    value: "By PayPal, wire transfer or direct deposit (ACH), sent once Sedo confirms the change of ownership",
    src: "sedoPayouts5",
    quote: "Depending on where you reside, Sedo issues payments in one of 3 ways: PayPal, Wire Transfer and Direct Deposit (ACH) ... Note: Money from domain sales is sent once we've confirmed a change of ownership.",
  },
  sedoBuyNowFaster: { value: "Sedo says fixed-price Buy Now domains sell up to three times faster than its other sale options", src: "sedoSell5", quote: "Buy Now domains offered at a fixed price are sold up to three times faster in comparison to other sales options." },
  sedoMakeOffer5: {
    value: "A Make Offer listing invites offers, and the seller negotiates with each interested buyer directly",
    src: "sedoSell5",
    quote: "Communicate to potential buyers that you are interested in receiving offers for your domain. You can start negotiating with any interested parties directly and agree on a price as soon as an offer is received. No initial fee",
  },
  sedoAuction: {
    value: "once the first offer arrives, the seller can put the name up for auction with that offer as the reserve price, from $59",
    src: "sedoSell5",
    quote: "Offer a domain for sale as \"Make Offer\". As soon as the first offer is received, you can put your domain up for auction – using the original offer as the reserve price ! Starting at just $59",
  },
  atomSellsForYou: {
    value: "Listing lets Atom agree sale terms with buyers for you and collect the payment; when the name sells, you transfer it promptly",
    src: "atomSellerTerms5",
    quote: "Atom sells for you. Listing a domain authorizes Atom to agree sale terms with buyers on your behalf and collect payment. When it sells, you must transfer it promptly.",
  },
  atomPayout5: { value: "the sale price less Atom's commission", src: "atomSellerTerms5", quote: "Your final payout is calculated based on the actual selling price of the domain, after deducting Atom’s commission." },
  atomExclusive5: {
    value: "Premium listings are exclusive and need 30 days' notice to remove; Standard and Plus listings are non-exclusive",
    src: "atomSellerTerms5",
    quote: "Premium listings are exclusive, must use Atom name servers, and need 30 days’ notice to remove. Plus and Standard listings are non-exclusive; Standard needs 3 days’ notice to remove.",
  },
  atomBrokerStart5: { value: "Tell Atom which domain you want and pay the one-time start fee, which covers research, finding the owner and the broker's time", src: "atomBroker5", quote: "To get started $64 One-time. Covers research on the domain, finding the owner, and your broker's time." },
  moExclusive5: { value: "MediaOptions requires an exclusive brokerage agreement for every name it represents", src: "mediaOptionsSell5", quote: "In addition, we require an exclusive brokerage agreement for all digital assets we represent, with no exceptions." },
  moAppraisal5: { value: "MediaOptions' appraisals include a report with comparable sales data, market trends and recommendations", src: "mediaOptionsSell5", quote: "Our domain name appraisals include a comprehensive report with comparable sales data, market trends, and expert recommendations." },
  moPayOnSuccess5: { value: "Contact a senior broker; you pay only if MediaOptions acquires the name", src: "mediaOptionsBuy5", quote: "You only pay if we are successful in acquiring your domain name. We are very flexible and easy to work with. Contact one of our senior domain name brokers" },
  brannansSubmit: { value: "Submit the domain for review; Brannans replies with next steps if it meets its criteria, with no fees or obligation to submit", src: "brannansHome5", quote: "Submit your domain and our team will review it. If it meets our criteria, we'll reach out with next steps. No fees, no obligation." },
  brannansBoth: { value: "Brannans handles outreach, negotiation and transfer for buyers and sellers", src: "brannansHome5", quote: "Whether you're acquiring a domain that's not for sale or selling one that is, Brannans handles the outreach, negotiation, and transfer." },
  brannansRequest5: { value: "Start an acquisition request and pay the deposit, which secures a dedicated broker", src: "brannansBuy5", quote: "Start Your Domain Acquisition Your $69.99 deposit secures a dedicated domain broker." },
  brannansEscrowFees5: { value: "the buyer pays the agreed price plus the commission and Escrow.com's fees", src: "brannansBuy5", quote: "If the seller agrees to sell the domain, you pay the negotiated sale price plus a 15% commission and fees at Escrow.com to securely transfer the domain to you." },
  brannansShorter: { value: "shorter names sell for more, the most consistent pattern in sales data", src: "brannansValue5", quote: "Shorter domain names sell for more. This is the single most consistent pattern in sales data." },
  brannansBuyer: {
    value: "a domain is premium if identifiable companies would pay a meaningful price for it; if no specific buyer comes to mind, it is probably worth less than the owner thinks",
    src: "brannansValue5",
    quote: "A domain is premium if identifiable companies would pay a meaningful price for it. If no specific buyer comes to mind, the domain is probably not as valuable as the owner thinks.",
  },
  brannansToolGap: { value: "it has bought names for clients at a third of GoDaddy's appraisal value and sold others at multiples of it", src: "brannansValue5", quote: "Brannans has acquired domains for clients at a third of the GoDaddy appraisal value and sold others at multiples of it." },
  brannansToolAlone: { value: "above $10,000, do not rely on a valuation tool alone", src: "brannansValue5", quote: BRANNANS_TOOL },
  daOffer: {
    value: "Make an offer on the domain and buy a $19.95 credit; DomainAgents finds and contacts the owner, and if it cannot, the credit moves to another name",
    src: "domainAgentsBuyers",
    quote: `${DA_CREDIT} 2 Offer Submission We'll work to find and contact the domain owner with your offer. If we can’t, you’ll receive a credit to make an offer on another domain name.`,
  },
  daEscrow: { value: "When a deal is agreed, DomainAgents sets up a licensed escrow transaction and helps with the transfer", src: "domainAgentsBuyers", quote: "If an agreement is reached, we set up a licensed escrow transaction, then help you transfer the domain name into your ownership." },
  daSellerDirect: { value: "sellers negotiate directly with the buyer, and DomainAgents runs the Escrow.com process and the transfer", src: "domainAgentsSellers", quote: "All negotiations are conducted directly between you and the buyer. ... If an agreement is reached, DomainAgents facilitates the Escrow.com process and the transfer of domain name ownership." },
  daConsultGuide: { value: "market-based price guidance from real offer and sale data, in a paid consultation; DomainAgents does not negotiate in that service", src: "domainAgentsConsulting", quote: "Market-Based Price Guidance Understand what the domain is likely worth in today’s market based on real-world offer and sale data." },
  gritStealth: { value: "A stealth acquisition service: Grit reaches out to the owner for you and negotiates; all sales go through a third-party escrow company", src: "gritBuying", quote: "Our firm offers a stealth acquisition service where we reach out to a domain owner on your behalf and negotiate the best possible price. ... All sales go through a safe and secure 3rd party escrow company." },
  gritOutbound: {
    value: "For sellers: researchers identify potential buyers, brokers contact decision makers, and a monthly newsletter reaches over 8,000 domain buyers and end users",
    src: "gritSelling",
    quote: "We have full time researchers that identify all potential buyers for a domain. ... We also do a monthly newsletter that goes out to over 8,000 domain buyers and end users that are regularly looking to buy premium domains.",
  },
  gritContact: { value: "Contact Grit through its site to discuss an acquisition or a sale", src: "gritSelling", quote: "Please contact us here in order to discuss the sale of your domains." },
  lumisBuyerOnly: { value: "Buyers only: Lumis is a buyer broker and does not help sell domain names", src: "lumisFaq", quote: "Lumis is a domain buyer broker. ... No. We do not assist in selling domain names." },
  lumisFee: { value: "No retainer; a fee only after the domain is secured, discussed per domain", src: "lumisAbout", quote: "There’s only a fee after your domain is secured. With no retainer, we depend on the success of the deal." },
  lumisStart: { value: "Email Sales@lumis.com to schedule a phone call", src: "lumisFaq", quote: "Reach out to our team via Sales@lumis.com and we’ll schedule a time for a phone call to discuss." },
  dnjNotComplete: {
    value: "DNJournal calls its sales column an educational tool, not a complete list, because many sales are kept private",
    src: "dnjLatest5",
    quote: "This column is meant to be an educational tool, not a complete list documenting ALL high value domain sales. Such a list is impossible to produce because many sales are kept private at the insistence of buyers, sellers or both.",
  },
  dynadotMedian: { value: "Dynadot says most domains sell cheaply: the median sale on its marketplace in Q2 2026 was $18.87", src: "dynadotValueGuide", quote: DD_MEDIAN },
  dynadotBuyerGroups: {
    value: "buyers come in three groups: end users who would build on the name, investors who resell, and, for plenty of names, nobody yet",
    src: "dynadotValueGuide",
    quote: "Buyers come in three groups. End users are businesses that would build on the name. Investors are resellers who buy names to sell them later. And for plenty of names, there's nobody yet.",
  },
  dynadotNoBuyer: { value: "an appraisal estimates the price without knowing who the buyer is", src: "dynadotValueGuide", quote: "An appraisal is an estimate of that price, made without knowing who the buyer is." },
  dynadotToolInputs: {
    value: "Dynadot's free tool weighs memorability, length, keyword popularity, the extension, historical aftermarket sales and search trends, and shows comparable sales",
    src: "dynadotAppraisalTool",
    quote: "Our domain appraisal tool estimates your domain’s value using key qualifiers, including: - Domain memorability - Domain length - Keyword popularity - Top-level domain value - Historical aftermarket sales data - Domain search trends ... Type in your domain and receive an estimated valuation, see comparable sales",
  },
  godaddyMethod: { value: "GoDaddy says its appraisal combines machine learning with real-market sales data", src: "godaddyAppraisal", quote: "Our exclusive algorithm combines machine learning with real-market sales data compiled from our 20+ years of experience." },
  // Saw.com, from its site source at commit 67e3e18 (SAW_SOURCE_CHECKED): the FAQ (src/routes/faq/+page.js).
  // Saw.com's appraisal page (src/lib/semantic/pages/appraisals-page.js, same commit).
  sawOutbound: { value: "Saw.com reports that its appraisal results page sends estimates above $200,000 to outbound brokerage", src: "sawAppraisals", quote: "The SAW.com results page sends estimates above $200,000 to outbound brokerage." },
  sawPriceAdvice: {
    value: "its brokers advise on the price of a domain you are buying or selling, so that a buyer does not overpay and a seller is not underpaid",
    src: "sawFaq",
    quote: "Brokers can provide advice on the pricing of the domain you are buying or selling, ensuring you do not overpay as a buyer or get under paid as a seller.",
  },
  // Seller proceeds calculator (SELLCALC_CHECKED, 1 January 2027).
  afternicBoostAccount: { value: "Boost is set for the whole account", src: "afternicLtoBlog", quote: "Boost is set for your whole account." },
  afternicNameservers: { value: "Afternic's nameservers are ns1.afternic.com and ns2.afternic.com", src: "afternicLtoBlog", quote: "Afternic nameservers are ns1.afternic.com and ns2.afternic.com." },
  afternicDownPayment: {
    value: "a lease-to-own down payment carries the Buy it Now commission, and the monthly payments the lease-to-own rate",
    src: "afternicLtoBlog",
    quote: "Down payments have the same commission structure as a Buy it Now sale, and the monthly payments follow our standard Lease to Own commission structure.",
  },
  afternicLtoPosted: { value: "Afternic's blog post of 29 October 2026 introduced lease-to-own down payments", src: "afternicLtoBlog", quote: "Introducing Lease to Own down payments: bigger commitment, same flexibility By Afternic | October 29, 2026" },
  sedoUnparkedBuyNow: { value: "15% also applies to a Buy Now sale from a listing that is not parked with Sedo", src: "sedoPriceListSc", quote: "15% also applies if your domain sells from a Buy Now or Buy Now Best Offer listing that is not parked or using the sales landing page." },
  sedoComNoMin: { value: "No minimum fee on Category I extensions, which include .com", src: "sedoPriceListSc", quote: "Top Level Domains (TLD) - Category I No minimum fee" },
} as const satisfies Record<string, TextFact>;

/** "9 December 2026" from "2026-12-09". */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}
