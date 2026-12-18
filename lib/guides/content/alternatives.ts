import type { Guide } from "../guides";
import { NS_PRICE as P, SRC, fmtDate, toLinks, type Source } from "../facts";
import { FACTS as BLOG_FACTS } from "@/lib/blog/facts";

/** [label](url) for inline prose. */
const a = (label: string, s: Source) => `[${label}](${s.url})`;
const d = (s: Source) => fmtDate(s.checked);

const HISTORY = "how-to-check-a-used-domains-history-before-buying";

/** Sister site's checklist for a taken domain (same operator; linked as a reader resource). */
const NAT_TAKEN = "https://namealreadytaken.com/what-to-do-when-a-domain-is-taken";
/** Sister site's route-by-route cost comparison; owns the "buy a domain that is taken" query (GSC overlap 2026-12-16). */
const NAT_ROUTES = "https://namealreadytaken.com/buy-a-domain-someone-owns-routes-compared";

/* Buyer-side costs, from data/blog-facts.json (broker pages captured 8 December 2026; escrow tiers; catch.club). */
const BR = BLOG_FACTS.brokers;
const BUYER_BROKERS = [BR.atomBuyer, BR.brannansBuyer, BR.dynadotBuyer, BR.mediaOptionsBuyer, BR.sawBuyer, BR.sedoBuyer];
const BROKER_LOW = Math.min(...BUYER_BROKERS.map((b) => b.pct));
const BROKER_HIGH = Math.max(...BUYER_BROKERS.map((b) => b.pct));
const CATCH_PCT = BLOG_FACTS.namesilo.catchClubFee.pct;
const ESCROW_T1 = BLOG_FACTS.escrow.tiers[0];
const FS = BLOG_FACTS.sources;
/** A blog-facts source as a guide Source (same URL, label and check date). */
const bs = (id: keyof typeof FS): Source => ({ url: FS[id].url, label: FS[id].label, checked: FS[id].checked });
const ESCROW_T2 = BLOG_FACTS.escrow.tiers[1];
const ESCROW_DAYS = BLOG_FACTS.escrow.typicalBusinessDays.value;
const NS_SELLER_PCT = BLOG_FACTS.namesilo.marketplaceSellerCommissionPct.value;
const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const ALTERNATIVES_GUIDE: Guide = {
  slug: "alternatives-when-the-domain-name-you-want-is-taken",
  question: "How to buy a domain that's already taken (and what to do if the owner won't sell)",
  metaTitle: "How to Buy a Domain That's Already Taken: Routes and Costs",
  metaDescription:
    "Buy a taken domain: check if it is listed, use the marketplace or a broker, contact the owner via WHOIS/RDAP, or backorder it. Cost and timeline per route.",
  answer: [
    `To buy a domain that's already taken, check whether it is listed for sale and buy it through that marketplace; if it isn't listed, contact the owner through the address in its ${a("WHOIS/RDAP record", SRC.icannLookup)} or hire a buyer broker, agree a price and pay through escrow; if it is close to expiry, backorder it. You can only buy it if the owner agrees to sell, so set a walk-away price first and keep an available alternative ready.`,
    `What each route adds to the price: nothing for the buyer on a listing where the seller pays the commission (${NS_SELLER_PCT}% at NameSilo Marketplace; Sedo also charges the seller), ${ESCROW_T1.ratePct}% (${money(ESCROW_T1.minFee)} minimum) at ${a("Escrow.com", bs("escrowFees"))} on a private deal up to ${money(ESCROW_T1.upTo)}, ${BROKER_LOW}% to ${BROKER_HIGH}% at ${BUYER_BROKERS.length} buyer brokers, or catch.club's ${CATCH_PCT}% plus registration if a backorder succeeds. [Every route to buy a domain someone owns, with costs](${NAT_ROUTES}) compares the same routes side by side.`,
    `If the owner won't sell, register the same name in another extension or modify the name; a UDRP complaint is only for trademark owners facing a bad-faith registration. Under ICANN rules an expired .com, .net or .org can take up to about 80 days to be released, and the owner can renew for most of that time (${a("ICANN registrant FAQ", SRC.icannRenewalFaq)}); [namealreadytaken's checklist for a taken domain](${NAT_TAKEN}) walks through reading what the domain is used for.`,
  ],
  datePublished: "2026-11-04",
  dateModified: "2026-12-19",
  howTo: {
    heading: "How to buy a taken domain, step by step",
    steps: [
      `Look the domain up in ${a("ICANN Lookup", SRC.icannLookup)} (free, seconds). Note the registrar, the expiry date and the status codes; the owner's name is usually redacted, but the record carries an email relay or web form that reaches them.`,
      "Visit the domain. A for-sale page or a parked page with a price or an offer form means the owner is selling; a live business usually means they are not.",
      `Search the marketplaces for the name. A buy-now listing is the fastest route: NameSilo Marketplace delivers most buy-now sales immediately (${a("NameSilo Marketplace", SRC.nsMarketplace)}), ${a("Afternic Fast Transfer", bs("afternicFastTransferBuy"))} moves eligible names instantly, and ${a("Atom", bs("atomBuyerTransfer"))} typically delivers within hours of verifying payment.`,
      `If it isn't listed, write to the owner through the relay with a short offer, or hire a buyer broker to approach them without naming you (${BR.sawTimeline.weeksMin} to ${BR.sawTimeline.weeksMax} weeks for most Saw.com acquisitions, ${BR.brannansBuyer.weeksMin} to ${BR.brannansBuyer.weeksMax} at Brannans, ${BR.atomBuyer.weeksMin} to ${BR.atomBuyer.weeksMax} at ${a("Atom", bs("pbAtomBroker"))} and MediaOptions).`,
      `Agree the price, then pay through the marketplace checkout or an escrow service, never by wire to a stranger. ${a("Escrow.com", bs("escrowDuration"))} says most transactions complete in ${ESCROW_DAYS} business days.`,
      `If the owner won't sell and the expiry date is near, place a backorder: catch.club charges ${CATCH_PCT}% plus registration only when it catches the name (${a("NameSilo blog", SRC.nsBlogBackorders)}). Otherwise register an alternative.`,
    ],
  },
  shortVersion: {
    heading: "Every route to buy a taken domain, compared",
    caption: `What each route adds to the owner's price, how long it takes and what decides whether it works. Fees from Escrow.com (${d(bs("escrowFees"))}), the brokers' own pages (${d(bs("pbAtomBroker"))}) and catch.club's terms via NameSilo's blog (${d(SRC.nsBlogBackorders)}).`,
    columns: ["Route", "Cost on top of the price", "Typical time", "What decides it"],
    rows: [
      ["Buy a marketplace listing", `None for the buyer where the seller pays the commission (NameSilo ${NS_SELLER_PCT}%, Sedo)`, "Minutes to hours for buy-now; a few days for a registrar transfer", "Whether the price is under your walk-away number"],
      ["Contact the owner directly", `Escrow.com: ${ESCROW_T1.ratePct}% (${money(ESCROW_T1.minFee)} min.) to ${money(ESCROW_T1.upTo)}, ${ESCROW_T2.ratePct}% (${money(ESCROW_T2.minFee)} min.) to ${money(ESCROW_T2.upTo)}, split as agreed`, `${ESCROW_DAYS} business days in escrow, after the owner replies`, "Whether the owner answers the relay and wants to sell"],
      ["Hire a buyer broker", `${BROKER_LOW}% to ${BROKER_HIGH}% commission, plus up to ${money(BR.sedoBuyer.serviceFee)} upfront; minimums up to ${money(BR.mediaOptionsBuyer.minCommission)}`, `${BR.sawTimeline.weeksMin} to ${BR.atomBuyer.weeksMax} weeks`, "Whether the owner will sell; a broker can approach without naming you"],
      ["Backorder it", `catch.club: ${CATCH_PCT}% plus registration, only on success`, "Up to about 80 days after expiry (.com, .net, .org)", "The owner not renewing, and no rival catching it first"],
      ["Register an alternative", `Registration only: .net ${P.netRegister.value}, .com ${P.comRegister.value} at NameSilo`, "At checkout", "Availability, and no business in your field on the original"],
    ],
    picks: [
      "Buy the listing when the domain is listed and the price is under your walk-away number.",
      "Contact the owner directly when the record has a relay or the parked page has an offer form, and you are happy to negotiate under your own name.",
      "Hire a broker when the owner is hard to reach, the name is worth thousands, or your company name would raise the price.",
      "Backorder it when the domain is unused, close to expiry and you can wait.",
      "Register an alternative when the owner won't sell or the price is above what the exact name is worth to you.",
    ],
  },
  optionsHeading: "Your options, compared",
  optionsIntro:
    "Each option below follows the same layout: who it suits, who it doesn't, what it is, what it does, how it compares with its closest alternative, and the bottom line. ✓ and ✗ describe how the option works; they are not ratings.",
  options: [
    {
      id: "buy",
      name: "Buy the domain from its owner",
      chips: [{ label: "Similar to", value: "Buying any second-hand asset: the seller sets the price" }],
      whoFor: "Brands that need the exact name, can pay a market price, and are dealing with a domain that is listed for sale or parked with an offer form.",
      whoNotFor: "Anyone on a fixed small budget, or buying from an owner who runs an active business on the name.",
      what: `Buying means paying the current owner to transfer the registration to you, either at a listed buy-now price, through an auction or offer, or through a broker who contacts the owner for you. NameSilo sends domains it does not list to its "Try to Buy" broker service through its partner Saw.com (${a("NameSilo blog", SRC.nsBlogTaken)}).`,
      capabilities: [
        { lead: "Instant delivery on buy-now listings.", text: `On the NameSilo Marketplace, buy-now domains are delivered immediately for most sales, auctions accept proxy bids and some sales offer payment plans (${a("NameSilo Marketplace", SRC.nsMarketplace)}, checked ${d(SRC.nsMarketplace)}).` },
        { lead: "The seller pays the commission.", text: `NameSilo charges sellers ${P.marketplaceCommission.value}, with no minimums and no listing fees; the buyer pays the listed price.` },
        { lead: "A broker hides who is buying.", text: "Useful when the owner's details are redacted or when revealing your company would raise the price. Ask the broker for its fee first." },
        { lead: "Transfer afterwards if you like.", text: `With the seller's authorization code you can move the domain; NameSilo says transfers in complete within ${P.transferDays.value} and add a year to the expiry date (${a("NameSilo transfers", SRC.nsTransfers)}).` },
      ],
      compareHeading: "How does buying compare with backordering?",
      compare: {
        caption: "How each path works, not a rating.",
        columns: ["Capability", "Buy", "Backorder"],
        rows: [
          ["Works while the owner still holds the domain — no waiting for expiry", "✓", "✗"],
          ["Price known before you commit — listed or negotiated price", "✓", "✗ (auction if contested)"],
          ["You pay nothing if it fails — no domain, no charge", "✓ (no deal, no payment)", "✓"],
          ["Result is certain once you pay — the domain is yours", "✓", "✗ (a catch can fail)"],
        ],
      },
      differences: [
        "Buying works on a domain someone is holding; a backorder works only if the owner lets it drop.",
        "Buying costs whatever the owner asks; a backorder has a published fee but no guarantee.",
      ],
      similarities: ["Both can end in an auction against other buyers."],
      bottomLine: "Buy when the domain is listed or parked with an offer form and the price is under your walk-away number. Set that number before you contact anyone.",
    },
    {
      id: "backorder",
      name: "Backorder the domain",
      chips: [{ label: "Similar to", value: "A standing order that only fills if the name is released" }],
      whoFor: "Buyers who can wait, are watching an unused domain close to its expiry date, and already have an available fallback name.",
      whoNotFor: "Anyone launching soon, or watching a domain that an active business uses and will almost certainly renew.",
      what: `A backorder asks a catching service to try to register a domain the moment the registry releases it. NameSilo's backorder platform is ${a("catch.club", { url: "https://catch.club/", label: "catch.club", checked: "2026-11-30" })}; the wider mechanics, other services and their prices are on ${a("urlsnatcher's backorder guide", { url: "https://urlsnatcher.com/guides/what-is-a-domain-backorder", label: "urlsnatcher", checked: "2026-11-30" })}.`,
      capabilities: [
        { lead: "Pay on success.", text: `catch.club charges a ${P.catchClubFee.value}, and nothing if the catch fails, but you must prefund your account (${a("NameSilo blog, 15 January 2026", SRC.nsBlogBackorders)}). DropCatch also charges only on success (${a("DropCatch: How it works", SRC.dropcatch)}).` },
        { lead: "Contested names go to auction.", text: "When several catch.club users backorder the same domain and it is caught, they enter a private auction that typically runs three to seven days." },
        { lead: "Slow by design.", text: "An expired gTLD domain passes through a grace period of up to 45 days, a 30-day redemption period and 5 days of pending delete before release." },
        { lead: "Other registrars compete.", text: "Dynadot also takes backorders on pending-delete domains, with a $5 spending requirement (" + a("Dynadot help", SRC.ddBackorder) + `, checked ${d(SRC.ddBackorder)}); if another service catches the name, your backorder fails.` },
      ],
      compareHeading: "How does backordering compare with buying?",
      compare: {
        caption: "How each path works, not a rating.",
        columns: ["Capability", "Backorder", "Buy"],
        rows: [
          ["Published fee — before you commit", `✓ (catch.club: ${P.catchClubFee.value})`, "✗ (owner's price)"],
          ["Needs the owner to let it expire — renewal ends the attempt", "✓", "✗"],
          ["Requires contacting the owner — directly or via a broker", "✗", "✓ (unless listed)"],
          ["Typical wait — from today", "Up to ~80 days after expiry", "Same day for buy-now listings"],
        ],
      },
      differences: [
        "A backorder never requires a conversation with the owner; buying usually does.",
        "A backorder's fee is published; whether it ever charges you depends on the owner, the registrar and rival catchers.",
      ],
      bottomLine: "Backorder an unused domain near its expiry date, and keep building on an available alternative while you wait. Treat a catch as a bonus, not a plan.",
    },
    {
      id: "extension",
      name: "Register the same name in another extension",
      chips: [{ label: "Similar to", value: "Keeping your name and changing the ending" }],
      whoFor: "Brands that reach customers through links, ads or app-store pages, where nobody in their field owns the .com.",
      whoNotFor: "Businesses whose customers hear the name and type it, when a company in the same field owns the .com.",
      what: `Registering another extension keeps the name and changes the ending, for example .net, .co or .io instead of .com. Each extension has its own price and its own registry rules; tld.reviews compares registrars for ${a(".io", { url: "https://tld.reviews/tlds/io", label: ".io", checked: "2026-11-30" })} and ${a(".co", { url: "https://tld.reviews/tlds/co", label: ".co", checked: "2026-11-30" })}.`,
      capabilities: [
        { lead: "Fastest path.", text: "An available name registers at checkout, with no owner to negotiate with." },
        { lead: "Known price.", text: `At NameSilo: .net ${P.netRegister.value}, .co ${P.coRegister.value}, .io ${P.ioRegister.value} for the first year (checked ${d(P.netRegister.source)}).` },
        { lead: "Check the renewal, not just year one.", text: `In NameSilo's price list .io renewed at ${P.ioRenew.value} and .co at ${P.coRenew.value}, against ${P.comRenew.value} for .com and ${P.netRenew.value} for .net (NameSilo API price list, ${d(P.ioRenew.source)}).` },
        { lead: "Country-code rules differ.", text: "Extensions such as .io and .co follow their registry's rules, not ICANN's gTLD expiry timeline." },
      ],
      compareHeading: "How does switching extensions compare with modifying the name?",
      compare: {
        caption: "How each path works, not a rating.",
        columns: ["Capability", "Other extension", "Modified name"],
        rows: [
          ["Keeps the exact name — the word people remember", "✓", "✗"],
          ["Keeps the .com — the default people type", "✗", "✓ (if available)"],
          ["Risk of sending type-in visitors to the .com owner — when they share your field", "✓ (high)", "✗ (lower)"],
          ["First-year price at NameSilo", `.net ${P.netRegister.value}`, `.com ${P.comRegister.value}`],
        ],
      },
      differences: [
        "Another extension keeps the name and gives up the .com; a modified name keeps the .com and gives up the exact name.",
      ],
      bottomLine: "Switch extensions when nobody in your field owns the .com and your traffic doesn't depend on people typing the name. Compare renewal prices before you commit.",
    },
    {
      id: "modify",
      name: "Modify the name",
      chips: [{ label: "Similar to", value: "Keeping the .com and adjusting the words" }],
      whoFor: "Founders who want a .com today and can live with a prefix, suffix, reordering or added place name.",
      whoNotFor: "Anyone whose variation would sit next to an active business in the same field; customers and trademark law may treat the two as the same.",
      what: "Modifying the name keeps the word that carries the meaning and changes the rest: a prefix such as get or try, a suffix such as hq or app, reordered words, or a place. The guide to finding a domain similar to a taken one covers six methods.",
      capabilities: [
        { lead: "Bulk checks.", text: `NameMog scores every available variation against the same query; investors and AI agents can check availability in bulk through the ${a("NameSilo MCP server", SRC.nsMcp)}, which exposes NameSilo's 80+ domain API methods.` },
        { lead: "Same price as any new name.", text: `A .com was ${P.comRegister.value} at NameSilo (checked ${d(P.comRegister.source)}).` },
        { lead: "Copy risk.", text: "A variation that differs by one prefix from an active brand in your field reads as a copy." },
        { lead: "Free to try.", text: "NameSilo's own search suggests variations when a name is taken." },
      ],
      compareHeading: "How does modifying the name compare with switching extensions?",
      compare: {
        caption: "How each path works, not a rating.",
        columns: ["Capability", "Modified name", "Other extension"],
        rows: [
          ["Keeps the .com — the default people type", "✓", "✗"],
          ["Keeps the exact name — the word people remember", "✗", "✓"],
          ["Needs a trademark check — before you build on it", "✓", "✓"],
        ],
      },
      differences: ["A modified name trades exactness for the .com; another extension trades the .com for exactness."],
      bottomLine: "Modify the name when you want a .com today and the taken name belongs to someone outside your field. Avoid variations that sit next to an active brand.",
    },
    {
      id: "udrp",
      name: "File a UDRP complaint (trademark owners only)",
      chips: [{ label: "Similar to", value: "A dispute process, not a purchase" }],
      whoFor: "Trademark owners whose mark was registered as a domain in bad faith, such as cybersquatting.",
      whoNotFor: "Anyone who simply wants the same name for a new business, or whose trademark postdates the registration.",
      what: `The Uniform Domain-Name Dispute-Resolution Policy is a complaint process that every ICANN-accredited registrar must follow. A trademark owner files with an approved dispute-resolution provider, or brings a case in court (${a("ICANN UDRP", SRC.icannUdrp)}).`,
      capabilities: [
        { lead: "Covers abusive registrations only.", text: "Wanting the name is not enough; the complaint must show bad faith." },
        { lead: "Applies at every accredited registrar.", text: "Registrars must follow the policy." },
        { lead: "Needs legal advice.", text: "Talk to a trademark lawyer before you file." },
      ],
      compareHeading: "How does a UDRP complaint compare with buying?",
      compare: {
        caption: "How each path works, not a rating.",
        columns: ["Capability", "UDRP complaint", "Buy"],
        rows: [
          ["Needs a trademark — registered rights in the name", "✓", "✗"],
          ["Needs the owner's agreement — to sell or transfer", "✗", "✓"],
        ],
      },
      differences: ["UDRP is a legal remedy against bad faith; buying is a voluntary deal."],
      bottomLine: "Use UDRP only against bad-faith registrations of your trademark. For every other taken domain, buy, backorder or choose an alternative.",
    },
  ],
  registrarTable: {
    heading: "Where can you buy, backorder and protect the name you end up with?",
    intro:
      "Whatever path you choose, the name ends up at a registrar. This checklist uses the same four capabilities for each registrar, including NameSilo. ✓ means an official page states it.",
    caption: "Rows in alphabetical order. Each cell comes from the official page listed under the table, with the date we checked it.",
    placement: "afterOptions",
    columns: [
      { key: "aftermarket", label: "Marketplace or backorder access", caption: "buy listed names or catch expiring ones" },
      { key: "ownNameservers", label: "Own nameservers allowed", caption: "point the domain at any DNS host" },
      { key: "postLoginCheck", label: "Extra check before domain changes after login", caption: "stops a hijacked session changing the domain" },
      { key: "freePrivacy", label: "Free WHOIS privacy", caption: "your details hidden at no charge" },
    ],
  },
  sections: [
    {
      heading: "If the owner won't sell: every option compared",
      paragraphs: [
        "If the owner won't sell at a price you accept, you still have four options: wait for a possible expiry, change the extension, change the name, or, for trademark owners facing bad faith, a UDRP complaint. Pick from what the taken domain is doing and what you can wait for.",
      ],
      table: {
        heading: "If the owner won't sell: every option compared",
        caption: `Costs are shown only where an official page states them; dates are when we checked. NameSilo prices: ${d(P.netRegister.source)}.`,
        columns: ["Option", "Typical cost & timeline", "Biggest risk", "Who it's for"],
      rows: [
        [
          "Buy it from the owner",
          `The owner's asking price. On the NameSilo Marketplace the seller pays a ${P.marketplaceCommission.value} commission and buy-now sales are delivered immediately for most sales; a transfer in from another registrar takes ${P.transferDays.value} at NameSilo.`,
          "Paying before you know your walk-away price; some owners will not sell at any price.",
          "Brands that need the exact name and can pay a market price.",
        ],
        [
          "Backorder it",
          `Pay only if the catch succeeds: catch.club charges a ${P.catchClubFee.value}. Release can take up to about 80 days after expiry.`,
          "The owner renews, the registrar sells the name before deletion, or another service catches it first.",
          "Buyers who can wait and already have an available fallback name.",
        ],
        [
          "Switch extensions",
          `The registration price. At NameSilo: .net ${P.netRegister.value}, .co ${P.coRegister.value}, .io ${P.ioRegister.value} for the first year. An available name registers at checkout.`,
          `A business on the .com gets your type-in visitors; renewals can cost more than year one (.io renews at ${P.ioRenew.value}).`,
          "Brands that reach customers through links, ads or app-store pages.",
        ],
        [
          "Modify the name",
          `The registration price of any available name (a .com was ${P.comRegister.value} at NameSilo).`,
          "A variation that looks like a copy of an active business in your field.",
          "Founders who want a .com now and can live with a prefix, suffix or reordering.",
        ],
        [
          "File a UDRP complaint (trademark only)",
          "Fees are set by the dispute-resolution provider and are not covered here.",
          "Fails if the name was registered before your trademark existed or without bad faith.",
          "Trademark owners facing cybersquatting.",
        ],
      ],
      },
    },
    {
      heading: "How do I find out who owns a taken domain and when it expires?",
      faq: true,
      paragraphs: [
        `To find out who owns a taken domain and when it expires, search it in ${a("ICANN Lookup", SRC.icannLookup)}, which returns the registrar, the creation and expiry dates and status codes over RDAP. The owner's name and email are often redacted, so the lookup usually tells you where the domain is registered and when it expires, but not who holds it.`,
        `When the owner's details are redacted, visit the domain itself. A taken domain usually shows a live business, a parked page with ads, or a for-sale page. A parked page often has an offer form; NameSilo's free parking pages, for example, let owners add a form that collects purchase offers (${a("NameSilo domain parking", SRC.nsParking)}). The [guide to finding out who owns a domain](/guides/how-to-find-out-who-owns-a-domain) covers contact relays and disclosure requests.`,
      ],
    },
    {
      heading: "How much does a .net cost at NameSilo if the .com I want is taken?",
      faq: true,
      paragraphs: [
        `If the .com you want is taken, a .net cost ${P.netRegister.value} for the first year at NameSilo on ${d(P.netRegister.source)}, and renewed at ${P.netRenew.value} a year in NameSilo's API price list of ${d(P.netRenew.source)}. On the same dates a .co cost ${P.coRegister.value} (renewing at ${P.coRenew.value}) and a .io ${P.ioRegister.value} (renewing at ${P.ioRenew.value}); a .com was ${P.comRegister.value} on ${a("NameSilo's pricing page", SRC.nsPricing)}.`,
        "A different extension works best when most customers reach you through links, ads or an app-store page. It works worst when a business in your field owns the .com, because people who hear your name will type .com and land on that business. Prices change, so check the price in your cart, and check the trademark register in your country before you build on the name.",
      ],
    },
    {
      heading: "How do I find an available variation of a taken domain name?",
      paragraphs: [
        "To find an available variation of a taken domain name, keep the word that carries the meaning and change the rest: add a short prefix such as get or try, add a suffix such as hq or app, reorder the words, or add a place. The [guide to finding a domain similar to a taken one](/guides/how-to-find-a-domain-name-similar-to-a-taken-one) covers six methods and which variants look like copies.",
        `NameSilo's own search also suggests variations when a name is taken (${a("NameSilo blog, 28 January 2026", SRC.nsBlogTaken)}).`,
      ],
    },
    {
      heading: "Can I buy a domain name that someone else already owns?",
      paragraphs: [
        `You can buy a domain name that someone else owns if the owner is willing to sell. If it is listed with a buy-now price you can buy it straight away; on the NameSilo Marketplace, buy-now domains are delivered immediately for most sales (${a("NameSilo Marketplace", SRC.nsMarketplace)}, checked ${d(SRC.nsMarketplace)}).`,
        `Before you contact an owner or bid, set a walk-away price: add the cost of your best alternative to what the exact name would save you, such as type-in visitors and the cost of renaming later. Before you pay, also [check the domain's history](/guides/${HISTORY}) for spam, malware or a blocklist entry you would inherit.`,
      ],
    },
    {
      heading: "What commission does the NameSilo Marketplace charge when a domain sells?",
      faq: true,
      paragraphs: [
        `The NameSilo Marketplace charges the seller a ${P.marketplaceCommission.value} commission when a domain sells, with no minimums and no listing fees, and the buyer pays the listed price (${a("NameSilo Marketplace", SRC.nsMarketplace)}, checked ${d(SRC.nsMarketplace)}).`,
      ],
    },
    {
      heading: "Can NameSilo contact the owner of a domain that isn't listed for sale?",
      paragraphs: [
        `Yes. For domains not listed in its marketplace, NameSilo offers a "Try to Buy" broker service through its partner Saw.com, according to ${a("NameSilo's blog post of 28 January 2026", SRC.nsBlogTaken)}. A broker contacts the owner for you, negotiates the price and handles the transfer. Ask the broker for its fee before you start.`,
      ],
    },
    {
      heading: "What happens after I buy a domain held at another registrar?",
      paragraphs: [
        `After you buy a domain held at another registrar, you can keep it there or transfer it using the authorization code from the seller. NameSilo says transfers to NameSilo complete automatically within ${P.transferDays.value}, and the transfer adds one year to the existing expiry date unless the domain was renewed at the previous registrar shortly before (${a("NameSilo domain transfers", SRC.nsTransfers)}, checked ${d(SRC.nsTransfers)}).`,
        `Domain investors who buy names to resell can park them at NameSilo for free, keep 100% of ad revenue (a Google AdSense account is required) and show an offer form on the parked page (${a("NameSilo domain parking", SRC.nsParking)}).`,
      ],
    },
    {
      heading: "How long after a domain expires can the owner still renew it?",
      paragraphs: [
        `After a .com, .net or .org domain expires, the owner can usually renew it during the registrar's auto-renew grace period, which ICANN describes as 1 to 45 days set by each registrar (${a("ICANN: 5 things registrants should know about the ERRP", SRC.icannErrp)}). Registrars must send at least two renewal reminders, about one month and one week before expiry, under the ${a("Expired Registration Recovery Policy", SRC.icannErrpPolicy)}, so an expiry date alone is a weak signal that a domain will become available.`,
      ],
    },
    {
      heading: "How long is the redemption grace period after an expired domain is deleted?",
      faq: true,
      paragraphs: [
        `The redemption grace period lasts 30 days after an expired .com, .net or .org domain is deleted, and the previous owner can still restore the domain during it. If it is not restored, the domain spends 5 days in pending delete and is then released for registration first come, first served (${a("ICANN registrant FAQ", SRC.icannRenewalFaq)}, checked ${d(SRC.icannRenewalFaq)}).`,
        "Added to an auto-renew grace period of up to 45 days, a gTLD domain can take up to about 80 days from its expiry date to become available. Many valuable domains never get there because the owner renews them or the registrar sells them before deletion.",
      ],
    },
    {
      heading: "What happens when several people backorder the same expiring domain at catch.club?",
      faq: true,
      paragraphs: [
        `When several people backorder the same expiring domain at catch.club and catch.club catches it, those users enter a private auction, which typically runs three to seven days, and the bidding decides who registers the domain. If only one person backordered it, that person gets it for a ${P.catchClubFee.value}, and nobody pays if the catch fails (${a("NameSilo blog, 15 January 2026", SRC.nsBlogBackorders)}).`,
        "A backorder is not a guarantee. Other services run their own catches for the same drop, and if one of them gets the domain, catch.club users have no recourse. Keep an available alternative ready while you wait.",
      ],
    },
    {
      heading: "What can I do if someone registered my trademark as a domain name in bad faith?",
      paragraphs: [
        `If someone registered your trademark as a domain name in bad faith, you can file a complaint under the Uniform Domain-Name Dispute-Resolution Policy (UDRP), which all ICANN-accredited registrars must follow (${a("ICANN UDRP", SRC.icannUdrp)}). Wanting the same name for a new business is not enough, and a domain registered before your trademark existed rarely qualifies. Talk to a trademark lawyer before you file.`,
      ],
    },
    {
      heading: "Which option should I pick when my domain name is taken?",
      paragraphs: [
        "Pick the option from what the taken domain is doing. If an active business in your field uses it, choose a new name rather than a variation. If it is listed for sale under your walk-away price, buy it. If it is parked with an offer form, make an offer or use a broker. If it is unused and close to its expiry date, place a backorder and keep an available alternative ready. If it is none of these, register a different extension or a variation.",
      ],
    },
  ],
  conditions: {
    heading: "When this answer changes",
    paragraphs: [
      "The expiry timeline on this page applies to generic top-level domains such as .com, .net and .org, which follow ICANN policy. Country-code domains such as .io and .co follow their own registry rules, so check the registry's renewal and deletion policy for those.",
      "Registrar terms vary. Each registrar sets its own auto-renew grace period, renewal fees after expiry and redemption fees. Prices and capabilities on this page were checked on the dates shown and may have changed since.",
    ],
  },
  nextStep: {
    text: "Enter the taken name or a description of your business to see which variations and other extensions are available, with their NameSilo prices and scores.",
    links: [
      { href: "/", label: "Search available alternatives" },
      { href: "/blog/premium-domain-brokers-compared", label: "Compare premium domain brokers: fees, minimums and confidentiality" },
    ],
  },
  faqs: [
    {
      q: "Can I buy a domain that is already taken?",
      a: "Yes, if the owner agrees to sell. A taken domain stays registered to its owner until the term ends, so you need a listing, an accepted offer or a broker deal. If the owner won't sell, your options are a backorder in case it expires, another extension or a modified name. A UDRP complaint applies only to bad-faith registrations of your trademark.",
    },
    {
      q: "How do I buy a domain someone else owns?",
      a: "Look it up in ICANN Lookup for its registrar and expiry date, then visit it. Buy a listed domain through the marketplace checkout, or use a parked page's offer form. Otherwise contact the owner through the registrar's privacy relay or hire a buyer broker. Pay through the marketplace or escrow, then receive the domain by push or by transfer with its authorization code.",
    },
    {
      q: "How much does it cost to buy a taken domain?",
      a: `The owner's price plus any fees you agree to. Escrow.com charges ${ESCROW_T1.ratePct}% (${money(ESCROW_T1.minFee)} minimum) up to ${money(ESCROW_T1.upTo)}. Buyer brokers take a commission on success, most plus a set fee: Atom ${BR.atomBuyer.pct}% plus ${money(BR.atomBuyer.startFee)}, Dynadot ${BR.dynadotBuyer.pct}% plus ${money(BR.dynadotBuyer.fee)}, MediaOptions typically ${BR.mediaOptionsBuyer.pct}% (${money(BR.mediaOptionsBuyer.minCommission)} minimum), Brannans ${BR.brannansBuyer.pct}% plus ${money(BR.brannansBuyer.deposit)}, Saw.com ${BR.sawBuyer.pct}% plus ${money(BR.sawBuyer.consultFee)} (${money(BR.sawBuyer.minCommission)} minimum), Sedo ${BR.sedoBuyer.pct}% plus ${money(BR.sedoBuyer.serviceFee)}.`,
    },
    {
      q: "How long does it take to buy a domain that is already taken?",
      a: `Minutes to hours for a buy-now listing, ${ESCROW_DAYS} business days for most Escrow.com transactions once a price is agreed, and ${BR.sawTimeline.weeksMin} to ${BR.atomBuyer.weeksMax} weeks through a buyer broker (Saw.com ${BR.sawTimeline.weeksMin} to ${BR.sawTimeline.weeksMax}, Brannans ${BR.brannansBuyer.weeksMin} to ${BR.brannansBuyer.weeksMax}, Atom and MediaOptions ${BR.atomBuyer.weeksMin} to ${BR.atomBuyer.weeksMax}). A backorder can take up to about 80 days after the expiry date, and the owner can renew for most of that time.`,
    },
    {
      q: "What if the taken domain isn't in use?",
      a: `Visit it first: a parked page may show a price or an offer form; if not, contact the owner or a broker. If the expiry date is close, backorder it: catch.club charges ${CATCH_PCT}% plus registration only when it catches the name. An expired .com can take up to about 80 days to be released, and the owner can renew for most of that time.`,
    },
  ],
  sources: toLinks(ALTERNATIVES_SOURCES_LIST()),
  related: [
    "how-to-find-out-who-owns-a-domain",
    "how-to-find-a-domain-name-similar-to-a-taken-one",
    HISTORY,
    "how-to-shortlist-domain-names-for-a-new-company",
  ],
};

/** Sources shown under the guide (registrar-table sources are added by the page from facts.ts). Hoisted function. */
function ALTERNATIVES_SOURCES_LIST(): Source[] {
  return [
  SRC.icannLookup,
  SRC.icannRenewalFaq,
  SRC.icannErrp,
  SRC.icannErrpPolicy,
  SRC.icannUdrp,
  SRC.nsPricing,
  SRC.nsApiPrices,
  SRC.nsMarketplace,
  SRC.nsBlogTaken,
  SRC.nsBlogBackorders,
  SRC.nsTransfers,
  SRC.nsParking,
  SRC.nsMcp,
  SRC.dropcatch,
  SRC.ddBackorder,
  bs("escrowFees"),
  bs("escrowDuration"),
  bs("afternicFastTransferBuy"),
  bs("atomBuyerTransfer"),
  bs("pbAtomBroker"),
  ];
}
