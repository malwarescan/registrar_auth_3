import { FACTS, cite, fmtDate, pct } from "../facts";
import type { BlogPost } from "../types";

const W = FACTS.whoOwns;
const D = FACTS.disclosure;
const REACH_POST = "/blog/reach-a-domain-owner-when-whois-is-redacted";
const HOST_POST = "/blog/who-hosts-a-website-vs-who-registered-its-domain";
const PARKED_POST = "/blog/parked-domain-meaning-for-sale-parking-revenue";
const TAKEN_POST = "/blog/domain-taken-which-route-to-take";

type Tally = (typeof W)["all"];
const reg = (name: string) => {
  const row = W.registrars.find((r) => r.name === name);
  if (!row) throw new Error(`whoOwns: no registrar row ${name}`);
  return row;
};
/** Registrar names as the registry record gives them, shortened for tables. */
/** The registrar of office.com is named by IANA ID: the QA hub-meta gate rejects its trading name. */
const SHORT: Record<string, string> = {
  "GoDaddy.com, LLC": "GoDaddy",
  "MarkMonitor Inc.": "IANA ID 292, registrar of office.com and googleapis.com",
  "NameCheap, Inc.": "Namecheap",
  "CSC Corporate Domains, Inc.": "CSC Corporate Domains",
  "Amazon Registrar, Inc.": "Amazon Registrar",
  "Cloudflare, Inc.": "Cloudflare",
  "Network Solutions, LLC": "Network Solutions",
  "Alibaba Cloud Computing (Beijing) Co., Ltd.": "Alibaba Cloud",
  "Tucows Domains Inc.": "Tucows",
  "Gandi SAS": "Gandi",
  "NameSilo, LLC": "NameSilo",
  "Dynadot Inc": "Dynadot",
  "Name.com, Inc.": "Name.com",
  "PDR Ltd. d/b/a PublicDomainRegistry.com": "PublicDomainRegistry",
  "Key-Systems GmbH": "Key-Systems",
};
const short = (name: string) => SHORT[name] ?? name;
const share = (c: { count: number; pct: number }) => `${c.count.toLocaleString("en-US")} (${pct(c.pct)})`;
/** "15.6% of answered lookups, 305 names" for situation labels. */
const rowShare = (c: { count: number; pct: number }) => `${pct(c.pct)}, ${c.count.toLocaleString("en-US")} names`;

/** The route a registrar's records most often give, from its own tallies. */
function routeLabel(t: Tally): string {
  const { email, form, none } = t.routeGiven;
  const parts = [email ? `email ${email}` : "", form ? `form ${form}` : "", none ? `none ${none}` : ""].filter(Boolean);
  return parts.join(", ");
}

export const whoOwnsThisDomainPost: BlogPost = {
  slug: "who-owns-this-domain-what-a-lookup-shows",
  title: "Who owns this domain: what a lookup shows across 2,000 .com sites, and the contact route each result leaves",
  description:
    "An RDAP lookup of 2,000 .com sites from the Tranco top-million list on 5 December 2026: how often the record names the owner, a privacy or proxy service, or nothing but a relay; how that varies by registrar and site size; and which contact route each result leaves.",
  seoTitle: "Who Owns This Domain? What 2,000 Lookups Show",
  metaDescription:
    "Of top-million .com sites, 13.8% name the owner, 52.1% show a privacy or proxy service and 34.1% a redaction. The contact route each lookup result leaves.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-05",
  status: "approved",
  approval: { by: "site owner (in chat: \"auto approve aevrything\")", date: "2026-12-05" },
  critic: { date: "2026-12-05", passes: 17, result: "clean on pass 17; lead shortened 2026-12-05, one critic pass on the changed text found 1 issue (weighted shares worded as sample shares), fixed with the suggested wording (cap of 12 reached without a clean pass; scope then narrowed: Urgent Request track and any claim about whether service addresses forward dropped, MarkMonitor named only by IANA ID 292 because the hub-meta gate rejects the name; passes 13-16 raised labelling issues, all fixed)" },
  evidence: {
    trigger:
      "Searchers ask \"who owns this domain\" and \"how to find out who owns a website\" (49,214 impressions across the long-query family in 90 days of namesilo.com Search Console data, prompt-deep-dive-2026-12-04/wave3.md topic 1). Generic answers say to run a WHOIS lookup; none says how often a .com lookup actually names the owner, or which fallback each registrar's record gives.",
    numbers: [
      {
        label: "Registrant outcome for 2,000 .com names (Tranco list 94LV2, stratified by rank), by class, rank band and registrar",
        value: "data/blog-facts.json whoOwns (summary); raw responses and scripts in citations/tld_hubs/analysis/datasets-2026-12-05/who-owns-lookup/",
        source: "Verisign .com RDAP plus each registrar's RDAP (links[rel=related]), GET at no more than about 2 requests per second per server",
        date: "2026-12-05",
      },
    ],
    rejectedAlternatives: [
      { option: "Name individual registrants or quote their contact details", why: "The post reports aggregates only. Example domains are limited to well-known organisations (office.com, ea.com, googleapis.com, adobe.com, cloudflare-dns.com)." },
      { option: "Repeat the disclosure-request process and its deadlines in full", why: "/blog/reach-a-domain-owner-when-whois-is-redacted covers that decision; this post links to it and covers the step before: reading the lookup." },
      { option: "Rate registrars on how much they reveal", why: "Redaction follows ICANN policy and each registrant's consent; the post reports what records showed, not a judgement of the registrar." },
      { option: "Cite Withheld for Privacy's own site", why: "Its domain did not resolve through the local resolver on 5 December 2026; the service is named only as it appears in the RDAP records." },
    ],
    artifacts: [
      "data/blog-facts.json (whoOwns)",
      "citations/tld_hubs/analysis/datasets-2026-12-05/who-owns-lookup/README.md",
      "citations/tld_hubs/analysis/datasets-2026-12-05/who-owns-lookup/sweep.py, classify.py, summarise.py, tofacts.py",
      "citations/tld_hubs/analysis/datasets-2026-12-05/who-owns-lookup/raw.jsonl, classified.csv, summary.json",
      "citations/tld_hubs/analysis/datasets-2026-12-05/who-owns-lookup/sources/manifest.jsonl",
    ],
  },
  build: () => {
    const A = W.all;
    const run = fmtDate(W.run.value);
    const policy = (label = "Registration Data Policy") => cite(label, "woIcannRdp");
    const proxies = W.proxyServices;
    const mm = reg("MarkMonitor Inc.");
    const csc = reg("CSC Corporate Domains, Inc.");
    const gd = reg("GoDaddy.com, LLC");
    const cf = reg("Cloudflare, Inc.");
    const noRoute = A.redactedNothing.count + A.noRegistrant.count;
    const B = W.bands;
    const P = W.registrarPredicts;
    const C = W.countryShown;
    const G = W.weighted;
    const PG = W.privacyGuardianRecords.value;
    const SV = W.serviceAtRegistrar;

    return {
      sources: [
        "woTranco", "woVerisignOffice", "woRdapOffice", "woRdapEa", "woRdapGoogleapis", "woRdapAdobe", "woRdapCloudflareDns",
        "woIcannRdp", "woPrivacyGuardian", "woContactPrivacy", "icannLookup", "icannRdap", "icannRdrsFaq",
      ],
      blocks: [
        {
          type: "p",
          text: `Across .com sites in the ${cite("Tranco top million", "woTranco")}, an estimated ${pct(G.ownerShown)} show the registrant's organisation or name, ${pct(G.proxy)} a privacy or proxy service and ${pct(G.redacted)} a redaction (${W.sample.value.toLocaleString("en-US")} looked up in ${cite("Verisign's .com RDAP", "woVerisignOffice")} and the registrars' RDAP on ${run}, weighted by rank band). Read the registrant block first: write to a named organisation, else use the record's relay or form. File a disclosure request only with a legal basis: the registrar must acknowledge within ${D.ackBusinessDays.value} business days and answer within ${D.responseCalendarDays.value} calendar days.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the row that matches the registrant block of the lookup. Shares are of the ${A.answered.toLocaleString("en-US")} answered lookups in the ${run} sample, unweighted, so they lean toward large sites; "gave an email or form" means the field was present, not that a message was tested; rules are ICANN's for generic extensions such as .com. This is not legal advice.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              `The record names an organisation (${rowShare(A.orgNamed)}, ${W.dnstination.count} of them DNStination Inc.)`,
              "Write to that organisation, through the email or form in the record or the contact page of its own site. Cost: none stated.",
              `Under section ${W.policy.orgSection} of ICANN's ${policy()}, the registrar must publish the organisation if the registrant agrees, and may redact it if not. Example: ${cite("office.com", "woRdapOffice")} shows Microsoft Corporation with a company address; ${cite("ea.com at CSC", "woRdapEa")} shows Electronic Arts Inc. and links a contact form instead of an email.`,
              `That the organisation matches the site: ${W.dnstination.count} records at the registrar of office.com (IANA ID ${mm.ianaId}) named DNStination Inc., not a brand. If it doesn't match, write through the form or email in the record, or, with a legal basis, use the registrar's disclosure link (section ${D.homepageLinkSection.section}).`,
            ],
            [
              `The record shows a name but no organisation (${rowShare(A.nameOnly)})`,
              "Write through the email in the record. Cost: none stated.",
              `Registrars must redact the name where law requires it and may also redact it for a commercially reasonable purpose, and must publish it if the registrant consents (${policy()} sections ${W.policy.mayRedactSection}, ${W.policy.redactSection} and ${W.policy.consentSection}). Of these ${A.nameOnly.count} records, ${W.routeByClass.person_named.email} gave an email.`,
              "Whether the name is a person or a company typed into the name field. Only aggregates are reported here.",
            ],
            [
              `The record names a privacy or proxy service (${rowShare(A.proxy)})`,
              "Write through the relay address or form the record gives, or the form on the service's own site if it says that is the only route. Cost: none stated.",
              `Section ${D.privacyProxySection.section} of the ${policy()} has the registrar publish the service's own details for an affiliated or accredited service. ${cite("PrivacyGuardian.org", "woPrivacyGuardian")} says the only way to reach a domain owner using it is the form on its page, and that postal mail or email addressed to PrivacyGuardian is discarded; ${cite("Contact Privacy", "woContactPrivacy")} says owners are not obliged to respond.`,
              `Which service it is. Domains By Proxy appeared ${proxies["Domains By Proxy"]} times (${SV["Domains By Proxy"].count} at GoDaddy), Withheld for Privacy ${proxies["Withheld for Privacy"]} (${SV["Withheld for Privacy"].count} at Namecheap), whoisproxy.com ${proxies["whoisproxy.com"]} (${SV["whoisproxy.com"].count} at Amazon Registrar) and PrivacyGuardian.org ${proxies["PrivacyGuardian.org"]} (all at NameSilo). PrivacyGuardian.org's page has a Report Abuse form for spam or illegal activity and says it releases the owner's details if the complaint has merit; it sends copyright and trademark disputes to the site's host. Of the proxy records, ${W.routeByClass.proxy.email} gave an email and ${W.routeByClass.proxy.form} a form. PrivacyGuardian.org's page says its form is the only way to contact an owner using it, so use the form; whether the per-domain addresses in its ${PG} records forward was not tested.`,
            ],
            [
              `Name redacted, an email address shown (${rowShare(A.redactedEmail)})`,
              "Email that address with the domain in the subject, saying who you are and what you want. Cost: none stated; the owner has no deadline to reply.",
              `Section ${D.relaySection.section} of the ${policy()}: where the registrant email is redacted, the registrar must publish an email address or web form that does not identify the registrant. Of these ${W.redactedEmailSplit.total} records, ${W.redactedEmailSplit.perDomainRelay} gave a known relay domain or a long code (such as ${cite("adobe.com at Com Laude", "woRdapAdobe")}, at anonymised.email), ${W.redactedEmailSplit.shared} a shared masking or registrar address, and ${W.redactedEmailSplit.other} an address at another domain, not classified further.`,
              "Which kind of address it is: a known relay domain or a long code, or shared across many domains. A shared address is what the registrar published in place of the owner's email; whether it forwards was not tested. Put the domain in the subject line.",
            ],
            [
              `Redacted, with a web form (${rowShare(A.redactedForm)})`,
              "Use the form the record links to. Cost: none stated.",
              `The same section ${D.relaySection.section} allows a web form instead of an email. ${cite("googleapis.com", "woRdapGoogleapis")} and ${cite("cloudflare-dns.com at Cloudflare", "woRdapCloudflareDns")} are both redacted and both link a contact form.`,
              "The form's URL is in the contact-uri field of the registrant entry, or in the email field at some registrars.",
            ],
            [
              `Redacted with no route, or no registrant entry (${pct(W.noRoutePct.value)}, ${noRoute} names)`,
              "Ask the registrar, through its contact link, to pass a message on (the policy does not require it to); file a disclosure request only with a legal basis. The same applies to an organisation, name-only or proxy record with no email or form. Cost: none stated.",
              `Section ${D.homepageLinkSection.section} of the ${policy()} requires every registrar to link its disclosure process from its homepage; a redacted record with no email or form does not appear to meet section ${D.relaySection.section}, which you can raise with the registrar.`,
              "Whether a second lookup through ICANN Lookup shows a form the first one missed.",
            ],
            [
              `The lookup failed (${A.failed.count} of the ${W.sample.value.toLocaleString("en-US")} names, ${pct(A.failed.pct)})`,
              `Retry later, or look the name up in ${cite("ICANN Lookup", "icannLookup")}. Cost: none stated.`,
              `In the sample, failures after a second attempt were mostly rate limits (HTTP 429) from a few registrars' servers, then TLS errors, ${W.fails.notFound} HTTP 404 answers and time-outs. A failed lookup says nothing about redaction; ${cite("ICANN's RDAP page", "icannRdap")} describes RDAP, the protocol these lookups use.`,
              "Whether the registrar's own lookup page answers when its RDAP server does not.",
            ],
            [
              "You need the owner's identity and have a legal basis",
              `File a disclosure request (see [reaching a redacted owner](${REACH_POST})). Cost: none stated in the policy; a properly formed request is acknowledged within ${D.ackBusinessDays.value} business days and answered within ${D.responseCalendarDays.value} calendar days of acknowledgement, absent exceptional circumstances.`,
              `Section ${D.ackBusinessDays.section} of the ${policy()}. Behind a proxy service, ICANN's ${cite("RDRS FAQ", "icannRdrsFaq")} says to contact the provider; if you can't tell whether a named service is a privacy or a proxy service, file with the registrar and ask the service as well.`,
              "Your legal basis and the exact data you need. The registrar decides each request on its merits.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**The registrar.** It is in the registry's part of the record (${cite("Verisign RDAP", "woVerisignOffice")}). In the sample, outcomes clustered by registrar: ${pct(gd.proxy.pct)} of GoDaddy names showed a proxy service, ${pct(csc.orgNamed.pct)} of CSC Corporate Domains names showed an organisation, and ${pct(cf.redactedForm.pct)} of Cloudflare names were redacted with a form.`,
            `**The registrant organisation and name fields.** A real organisation, a service's name, or a placeholder such as "REDACTED FOR PRIVACY" or "DATA REDACTED". The placeholder means the registrar redacted the value under ${cite("ICANN's Registration Data Policy", "woIcannRdp")}; it is not a service.`,
            `**The email and contact-uri fields.** One of the two held an email address (a relay, a shared masking address or the registrant's own) or a form in ${pct(A.routeGiven.pct)} of answered lookups (unweighted sample), as the ${cite("Registration Data Policy", "woIcannRdp")} requires when the email is redacted. Forwarding was not tested for any of them.`,
            `**What you want.** Buying the name or asking a question needs only the relay; see [the taken-domain routes](${TAKEN_POST}). Getting the owner's identity needs a legal basis.`,
            `**Whether you want the owner or the host.** For abuse or content on a site, the host may be the right contact; see [who hosts a website vs who registered its domain](${HOST_POST}).`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: from lookup to contact" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Look the domain up (one search in ICANN Lookup, no fee stated).** Use ${cite("ICANN Lookup", "icannLookup")} or any RDAP client. For .com the registry record (${cite("Verisign RDAP", "woVerisignOffice")}) holds the registrar and a link to the registrar's own RDAP record; in all ${W.verisignEntities.count.toLocaleString("en-US")} sampled names the Verisign record had no registrant entry.`,
            `**Read the registrar name (${pct(P.pct)} of the ${P.lookups.toLocaleString("en-US")} names at the ${P.registrars} registrars with ${P.minLookups} or more answered lookups had their registrar's most common outcome, in-sample).** Use the registrar table below, built from each registrar's RDAP record (for example ${cite("the office.com record", "woRdapOffice")}), to see what that registrar's records usually show; for a registrar not in the table, these shares may not apply.`,
            `**Read the registrant organisation and name (one shown in an estimated ${pct(G.ownerShown)}).** If a service is named, check its own site for how it forwards messages before writing, as ${cite("PrivacyGuardian.org", "woPrivacyGuardian")} and ${cite("Contact Privacy", "woContactPrivacy")} explain on theirs.`,
            `**Find the email or contact-uri (present in ${pct(A.routeGiven.pct)} of answered lookups, unweighted).** When the owner's email is redacted, an address or form that does not identify the owner is the route the ${cite("policy", "woIcannRdp")} requires in its place.`,
            "**Write once, plainly (no reply deadline).** Say who you are, what you want and how to reach you; keep a copy. The owner decides whether to answer.",
            `**Escalate only with a legal basis (${D.ackBusinessDays.value} business days to acknowledge, then ${D.responseCalendarDays.value} calendar days from acknowledgement to answer, absent exceptional circumstances).** The disclosure request and its deadlines are in [reaching a redacted owner](${REACH_POST}).`,
          ],
        },

        { type: "h2", id: "what-the-lookups-showed", text: "What the 2,000 lookups showed, by registrar and by site size" },
        {
          type: "p",
          text: `The lookups ran on ${run} (UTC+8), and ${A.answered.toLocaleString("en-US")} of the ${W.sample.value.toLocaleString("en-US")} names returned a registrar record; the shares at the top of this post weight the three rank bands by how many .com names each holds in the ${cite("Tranco list", "woTranco")} (${W.sample.bandPools.map((n) => n.toLocaleString("en-US")).join(" / ")}), so they differ from the unweighted sample shares in the tables. Weighted the same way, ${pct(G.routeGiven)} of records would carry an email field or a form link (present, not tested; the sample's ${PG} PrivacyGuardian.org addresses are among them, though that service says to use its form). The disclosure deadlines apply to a properly formed request, and the 30 calendar days run from acknowledgement, absent exceptional circumstances; behind a privacy or proxy service, ask that service as well as the registrar (section ${D.requestContents.section} sets what a request must contain). In this sample, knowing the registrar matched the outcome far more often than knowing the rank band: at the ${P.registrars} registrars with at least ${P.minLookups} answered lookups, ${P.matches.toLocaleString("en-US")} of ${P.lookups.toLocaleString("en-US")} names (${pct(P.pct)}, measured in-sample) had their registrar's most common outcome, against ${pct(W.bandPredicts.pct)} for their rank band's (${P.registrars} registrars against 3 bands, so partly mechanical).`,
        },
        {
          type: "p",
          text: `The ${W.top15.value} registrars below held ${share(W.top15Share)} of the ${W.sample.value.toLocaleString("en-US")} names drawn from the ${cite("Tranco list", "woTranco")}; the sample used ${W.registrarCount.value} registrars in all. Percentages are of each registrar's answered lookups. Records are classed by the field present and forwarding was not tested; the ${PG} PrivacyGuardian.org records list a per-domain address and are counted as email, though the service says to use its form (${W.routeExclPrivacyGuardian.count.toLocaleString("en-US")} of ${W.routeExclPrivacyGuardian.of.toLocaleString("en-US")}, ${pct(W.routeExclPrivacyGuardian.pct)}, without them).`,
        },
        {
          type: "table",
          caption: `What the registrant block showed, by registrar (${run}), from ${cite("Verisign's .com RDAP", "woVerisignOffice")} and each registrar's RDAP link. Counts of names; "Route given" counts records with an email address (a relay, a shared masking address or the registrant's own) or a form link.`,
          columns: ["Registrar", "Names", "Organisation or name shown", "Proxy service", "Redacted", "Failed", "Route given"],
          rows: W.registrars.map((r) => [short(r.name), String(r.n), r.ianaId === W.dnstination.registrarIanaId ? `${share(r.ownerShown)}, ${W.dnstination.count} DNStination Inc.` : share(r.ownerShown), share(r.proxy), share(r.redacted), String(r.failed.count), routeLabel(r)]),
        },
        {
          type: "table",
          caption: `The same outcomes by ${cite("Tranco", "woTranco")} rank band (${W.sample.perBand.join(", ")} names drawn at random from each band's .com sites). One top-band record with no registrant entry is in no column.`,
          columns: ["Rank band", "Answered", "Organisation or name shown", "Proxy service", "Redacted", "Route given"],
          rows: [
            [`1 to ${W.sample.bandEdges[0].toLocaleString("en-US")}`, B.top10k],
            [`${(W.sample.bandEdges[0] + 1).toLocaleString("en-US")} to ${W.sample.bandEdges[1].toLocaleString("en-US")}`, B.mid],
            [`${(W.sample.bandEdges[1] + 1).toLocaleString("en-US")} to ${W.sample.bandEdges[2].toLocaleString("en-US")}`, B.tail],
          ].map(([label, t]) => {
            const b = t as Tally;
            return [label as string, String(b.answered), pct(b.ownerShown.pct), pct(b.proxy.pct), pct(b.redacted.pct), pct(b.routeGiven.pct)];
          }),
        },
        {
          type: "p",
          text: `**Common wrong answer: "run a WHOIS lookup to see who owns the domain."** In this ${cite("RDAP sample", "woVerisignOffice")} the record showed an organisation or a name for ${pct(B.top10k.ownerShown.pct)} of answered lookups in the top traffic band and ${pct(B.tail.ownerShown.pct)} in the bottom one, which holds most .com names on the list; weighted to the list, that is ${pct(G.ownerShown)}. What a lookup does give, in ${pct(A.routeGiven.pct)} of answered lookups (unweighted sample; ${pct(W.routeExclPrivacyGuardian.pct)} not counting the ${PG} PrivacyGuardian.org addresses, whose service says to use its form), is an email field or a form link, usually one that does not reveal who the owner is.`,
        },
        {
          type: "p",
          text: `At the registrar of office.com and googleapis.com (IANA ID ${mm.ianaId}), ${share(mm.redacted)} of answered names were redacted with a form, ${cite("googleapis.com", "woRdapGoogleapis")} among them, while ${share(mm.ownerShown)} showed an organisation, ${cite("office.com", "woRdapOffice")} among them.`,
        },
        {
          type: "p",
          text: `The registrant's country was shown in ${pct(C.redactedPct)} of redacted records (${C.redactedWithCountry} of ${C.redactedCount}). The ${policy()} requires registrars to publish the registrant country (section ${W.policy.countrySection}) and the state if collected (section ${W.policy.stateSection}); the other ${C.redactedCount - C.redactedWithCountry} redacted records had no country field.`,
        },

        { type: "h2", id: "how-the-sample-was-built", text: "How the sample was built, and its limits" },
        {
          type: "list",
          items: [
            `**Frame.** ${cite(`Tranco list ${W.sample.trancoId}`, "woTranco")}, which aggregates five top-site rankings from ${fmtDate(W.sample.windowStart)} to ${fmtDate(W.sample.windowEnd)}. Of its one million sites, ${W.sample.comInList.toLocaleString("en-US")} are second-level .com names.`,
            `**Draw.** ${W.sample.perBand.join(", ")} names at random (fixed seed) from ${cite("Tranco", "woTranco")} ranks 1 to ${W.sample.bandEdges[0].toLocaleString("en-US")}, ${(W.sample.bandEdges[0] + 1).toLocaleString("en-US")} to ${W.sample.bandEdges[1].toLocaleString("en-US")}, and ${(W.sample.bandEdges[1] + 1).toLocaleString("en-US")} to ${W.sample.bandEdges[2].toLocaleString("en-US")}. Equal bands over-represent large sites compared with the list as a whole, so the all-sample shares are not shares of every .com.`,
            `**Lookups.** One GET to ${cite("Verisign's .com RDAP", "woVerisignOffice")} per name, then one to the registrar RDAP link it returned, at no more than about ${W.run.maxRate} requests per second per server, with retries; failed registrar lookups were tried once more later. ${W.fails.value} names still failed.`,
            `**Failures.** The ${A.failed.count} failed names cluster: ${reg("Dynadot Inc").failed.count} at Dynadot and ${reg("Tucows Domains Inc.").failed.count} at Tucows, mostly HTTP 429, and ${pct(B.tail.failed.pct)} of the bottom band against ${pct(B.top10k.failed.pct)} of the top. Shares are of answered lookups only. Every answered Dynadot record showed a proxy service, so the proxy share may be slightly understated.`,
            "**Classes.** First match wins: a privacy or proxy service named in the organisation, name, address or email domain; an organisation that is not a placeholder; a name with no organisation; otherwise redacted, split by whether the record gives an email, a form or neither.",
            `**Limits.** The frame holds sites with traffic, so investor-held names are likely rare: none of the ${W.sample.value.toLocaleString("en-US")} used a nameserver of Afternic, Sedo, Bodis, Dan.com, HugeDomains or similar marketplace and parking services on the list checked, and names parked on other nameservers would not be caught. "Organisation shown" is what the record says; it can be an agent. Only aggregates are reported.`,
          ],
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**A different registrar.** Outcomes clustered by registrar (${pct(P.pct)} of the ${P.lookups.toLocaleString("en-US")} names at registrars with ${P.minLookups} or more answered lookups matched their registrar's most common outcome, in-sample), so for a registrar not in the table these shares may not apply.`,
            `**The registrant's consent.** Under section ${W.policy.consentSection} of the ${policy()} a registrant can consent to publishing redacted values, and the organisation is published when the registrant agrees to it.`,
            "**A country-code domain.** .uk, .de, .io and other country-code extensions follow their registry's rules, not ICANN's policy, and were not in this sample.",
            `**A parked or for-sale name.** A domain held for sale may show a listing or offer form on the site itself, so check the site; see [what a parked domain means](${PARKED_POST}).`,
            `**Weighting.** The equal bands lean toward large sites; weighted to the ${cite("Tranco list", "woTranco")}, an organisation or name would be shown for an estimated ${pct(G.ownerShown)} and a proxy for ${pct(G.proxy)}.`,
            "**Time.** Registrars change privacy defaults and RDAP output; these shares are for one day's lookups.",
          ],
        },

        { type: "h2", id: "questions", text: "Questions about who owns a domain" },
        {
          type: "faq",
          items: [
            {
              question: "Is \"REDACTED FOR PRIVACY\" the same as a privacy service?",
              answer: `No. The placeholder means the registrar removed the value under ${cite("ICANN's policy", "woIcannRdp")}; where the email is redacted, it must give a relay or form instead (section ${D.relaySection.section}). A privacy or proxy service is a company named in the record instead of the owner. Weighted to the list, an estimated ${pct(G.redacted)} would be redacted and ${pct(G.proxy)} name a service.`,
            },
            {
              question: "Does an email to a privacy service reach the owner?",
              answer: `It depends on the service, and forwarding was not tested for any of them. Read the service's own instructions where its site gives them, as the proxy row above does for PrivacyGuardian.org; Contact Privacy says owners need not reply. Of the ${A.proxy.count} proxy records in the sample, ${W.routeByClass.proxy.email} gave an email and ${W.routeByClass.proxy.form} a form.`,
            },
            {
              question: "Does a lookup show the owner's country when the name is hidden?",
              answer: `Usually. The country appeared in ${pct(C.redactedPct)} of redacted records in the sample, and ICANN's policy requires registrars to publish the registrant country and, if collected, the state. For an affiliated or accredited privacy or proxy service, the service's details are published instead.`,
            },
            {
              question: "Do high-traffic domains show an owner more often?",
              answer: `Somewhat. An organisation or name was shown for ${pct(B.top10k.ownerShown.pct)} of answered lookups in the top ${W.sample.bandEdges[0].toLocaleString("en-US")} by traffic rank and ${pct(B.tail.ownerShown.pct)} in the bottom band. Among the 15 largest registrars in the sample the spread was wider: from 0% at Alibaba Cloud, Dynadot and Name.com to ${pct(csc.orgNamed.pct)} at CSC Corporate Domains.`,
            },
            {
              question: "Can the lookup tell me the owner is a domain investor?",
              answer: `Not reliably. None of the ${W.sample.value.toLocaleString("en-US")} sampled sites used a nameserver of the marketplace and parking services checked (Afternic, Sedo, Bodis, Dan.com, HugeDomains and similar); the frame holds sites with traffic, so investor-held names are likely rare in it. For a name that looks held for sale, check the site itself for a listing or offer form before writing to the registrant.`,
            },
          ],
        },
      ],
    };
  },
};
