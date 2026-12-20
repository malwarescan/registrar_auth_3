import { FACTS, cite, fmtDate, usd } from "../facts";
import type { BlogPost } from "../types";

const H = FACTS.hosting;
const U = FACTS.udrp;
const REACH_POST = "/blog/reach-a-domain-owner-when-whois-is-redacted";
const TAKEN_POST = "/blog/domain-taken-which-route-to-take";
const UDRP_POST = "/blog/udrp-or-buy-the-domain";
const OWNER_GUIDE = "/guides/how-to-find-out-who-owns-a-domain";

export const hostVsRegistrarPost: BlogPost = {
  slug: "who-hosts-a-website-vs-who-registered-its-domain",
  title: "Who hosts a website vs who registered its domain: three lookups and whom each one lets you contact",
  description:
    "The registrar, the DNS provider and the web host can be three different companies. Three lookups (domain RDAP, the NS and A records, and RDAP on the IP address) name each one, shown on example.com and python.org on 4 December 2026, with what the registrar must do with an abuse report under section 3.18 of ICANN's Registrar Accreditation Agreement and what a CDN in front of a site changes.",
  seoTitle: "Who Hosts a Website vs Who Registered Its Domain",
  metaDescription:
    "Registrar, DNS provider and web host can be three companies. Three lookups name each: RDAP on the domain, its NS and A records, and RDAP on the IP.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-04",
  status: "approved",
  approval: { by: "site owner (in chat: \"approve all deploy everything\")", date: "2026-12-04" },
  critic: { date: "2026-12-04", passes: 2, result: "clean on pass 2 (pass 1: 13 findings and 1 typo, all fixed)" },
  evidence: {
    trigger:
      "Searchers ask \"where is this website hosted\" and \"how to find out where a website is hosted\" (133 queries, 4,294 impressions over 90 days); the decision behind the lookup is whom to contact about a site, and the registrar, DNS provider and host are often confused for one another.",
    numbers: [
      { label: "Lookup outputs for example.com and python.org", value: "data/blog-facts.json hosting.example* and hosting.python*", source: "RDAP (Verisign, Public Interest Registry, ARIN), dig +tcp @1.1.1.1 and @elliott.ns.cloudflare.com, whois -h whois.arin.net; raw outputs in lookups/manifest.jsonl", date: "2026-12-04" },
      { label: "TLDs with an RDAP server (1,205 of 1,435; 76 of 248 two-letter country codes)", value: "Computed from IANA's RDAP bootstrap file against the root zone list", source: "data/blog-facts.json hosting.rdapCoverage", date: "2026-12-04" },
    ],
    rejectedAlternatives: [
      { option: "Run the lookups on a client or flood site, or on a NameSilo customer's domain", why: "Only neutral domains were used: example.com, which IANA maintains for documentation, and python.org, a public open-source project site." },
      { option: "Name the origin host behind a CDN", why: "Public DNS and RDAP stop at the CDN's addresses; Cloudflare's policy says it gives the origin IP to the hosting provider, so any origin named here would be a guess." },
      { option: "Repeat the redacted-owner and taken-domain walkthroughs", why: "The posts at /blog/reach-a-domain-owner-when-whois-is-redacted and /blog/domain-taken-which-route-to-take cover reaching the registrant and buying the name; this post links to them." },
    ],
    artifacts: [
      "data/blog-facts.json (hosting)",
      "citations/tld_hubs/analysis/namemog-blog-2026-12-04/lookups/manifest.jsonl",
      "citations/tld_hubs/analysis/namemog-blog-2026-12-04/manifest.jsonl",
    ],
  },
  build: () => {
    const run = fmtDate(H.runDate.value);
    const raa = (label = "Registrar Accreditation Agreement") => cite(label, "icannRaa");
    const cf = (label = "Cloudflare's abuse policy") => cite(label, "cloudflareAbuse");
    const cov = H.rdapCoverage;
    const pyA = H.pythonA.value.split(", ");
    const exA = H.exampleA.value.split(", ");

    return {
      sources: [
        "icannLookup", "icannRdap", "icannRdp", "rdapExampleCom", "rdapPythonOrg", "arinIpCloudflare", "arinIpCloudflare2", "arinIpFastly", "arinIpAmazon",
        "arinRdap", "ripeRdap", "ianaRdapBootstrap", "ianaTldList", "ianaExample", "icannRaa", "cloudflareAbuse", "wipoFees",
      ],
      blocks: [
        {
          type: "p",
          text: `The company that registered a domain, the one that runs its DNS and the one that serves its pages can all differ, and three lookups name each: RDAP on the domain gives the registrar and its abuse contact, the NS and A records give the DNS operator and the site's IP addresses, and RDAP on an IP address gives the network that holds it. Run on ${run}, python.org split three ways: registrar ${H.pythonRegistrar.value} (IANA ID ${H.pythonRegistrar.ianaId}), a nameserver at an address ARIN lists to an Amazon organization, and web addresses in ${H.pythonIpNet.value}'s ${H.pythonIpNet.net.split(" (")[0]} block. Contact the registrar about the domain itself: under section ${H.raaAbuseContact.section} of ICANN's ${raa()} it must confirm receipt of an abuse report and take reasonable and prompt steps to investigate; contact the host about the content, and when the IP belongs to Cloudflare's CDN, its abuse process forwards the report to the site's operator and hosting provider.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the first row that matches. Registrar duties are ICANN's for generic extensions such as .com and .org; lookups and policies as checked on ${run}. This is not legal advice.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "A site is phishing, spreading malware or part of a botnet",
              "Report to the registrar's abuse contact from the domain's RDAP record, and to the abuse address of the network holding the site's IP. Cost: no fee stated.",
              `Section ${H.raaDnsAbuse.section} of the ${raa()}: with actionable evidence of DNS Abuse (malware, botnets, phishing, pharming, and spam that delivers them), the registrar must promptly take appropriate mitigation action, weighing the severity of the harm and the possible collateral damage.`,
              "Whether the domain was registered for abuse or is a legitimate site that was hacked. For a hacked site, lead with the host. Send the exact URLs, dates and what each page does.",
            ],
            [
              "One page carries content you want removed (copyright, defamation, personal data)",
              "Report to the host, found through the IP lookup; if the IP belongs to a CDN, use the CDN's abuse form. Cost: no fee stated.",
              `${cf("Cloudflare")} says registrars can act only on entire domains and are generally not the right place for content complaints; for sites using its CDN it forwards the report to the operator and the hosting provider and gives the host the origin IP.`,
              "Whether the IP's network is a CDN or the host. Read the network's own abuse policy.",
            ],
            [
              "You want to buy the domain",
              `None of the three owns it; the registrant does. Reach the registrant through the registrar's relay or a listing. Cost: the negotiated price. See [the taken-domain routes](${TAKEN_POST}).`,
              `The RDAP record names the registrar, not the owner. A registrar that redacts the registrant's email must publish an email address or web form that reaches them (${cite("Registration Data Policy", "icannRdp")} section ${FACTS.disclosure.relaySection.section}); the route is covered in [reaching a redacted owner](${REACH_POST}). ${cite("ICANN Lookup", "icannLookup")} shows the registrar.`,
              "The domain's status and expiry date in RDAP, and whether it is listed for sale.",
            ],
            [
              "The domain name itself uses your trademark",
              `Write to the registrant, or file a UDRP complaint; see [UDRP or buy it](${UDRP_POST}). Cost: ${usd(U.wipoSingle1to5.value)} at WIPO for 1 to 5 domains and one panelist.`,
              `${cf("Cloudflare")} directs trademark concerns about a domain name to the registrant and follows ICANN's UDRP; fee from ${cite("WIPO's schedule", "wipoFees")}.`,
              "The domain's creation date in RDAP against the date of your trademark. The creation date is only a floor: the current holder may have acquired the name later, and RDAP doesn't show changes of owner.",
            ],
            [
              "It's your own site and you've lost track of where it lives",
              "Run the three lookups: RDAP names the registrar you renew with, NS names who edits your records, the IP names the host or CDN. Cost: no fee stated for the lookups.",
              `On ${run} python.org's RDAP record listed the registrar ${H.pythonRegistrar.value} and nameservers on awsdns hostnames: the registrar and the DNS operator are separate entries (${cite("PIR RDAP", "rdapPythonOrg")}).`,
              `Whether the IP belongs to a CDN: ${cf("Cloudflare")} says its addresses appear in the DNS of sites using its proxy, so the three lookups won't show the origin host; check the origin settings in your CDN account.`,
            ],
            [
              "You report for law enforcement or a designated authority",
              `Use the registrar's dedicated authority contact. Cost: no fee stated; well-founded reports of Illegal Activity are reviewed within ${H.raaAuthorities.hours} hours.`,
              `Section ${H.raaAuthorities.section} of the ${raa()} requires a dedicated email and phone, staffed around the clock, for authorities designated by the government where the registrar is established or has an office.`,
              "That your agency is designated in that registrar's jurisdiction.",
            ],
            [
              "The domain ends in a country code such as .de or .io",
              `Use the registry's own lookup: ${cov.noRdapExamples} had no RDAP server in IANA's bootstrap file. Cost: no fee stated.`,
              `${cov.ccWithRdap} of the ${cov.ccTlds} two-letter country-code extensions in the root zone had an RDAP server listed, against ${cov.value.toLocaleString("en-US")} of ${cov.rootTlds.toLocaleString("en-US")} extensions overall (${cite("IANA bootstrap", "ianaRdapBootstrap")}, ${cite("IANA TLD list", "ianaTldList")}). ICANN's section ${H.raaAbuseContact.section} duties bind its accredited registrars for generic extensions.`,
              "The registry's own abuse and complaint rules; ICANN's do not apply to country-code registries.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            "**Is the problem the domain or the content?** A registrar acts on the whole domain; a host can remove a single page. Phishing and malware concern both; a copyright complaint about one page concerns the host.",
            `**Which company holds which role.** Domain RDAP names the registrar, the NS record names the DNS operator, and the IP's network names the host or a CDN in front of it. On ${run} example.com used Cloudflare for DNS and for its addresses, while its registrar entry read "${H.exampleRegistrar.value}" (IANA ID ${H.exampleRegistrar.ianaId}; ${cite("Verisign RDAP for example.com", "rdapExampleCom")}).`,
            `**Whether a CDN sits in front.** If the IP's network is a CDN, the three lookups won't show the origin host. ${cf("Cloudflare")} gives the origin IP to the hosting provider, not as a rule to the reporter.`,
            `**What you want from the contact.** An abuse report needs evidence; a purchase needs the registrant, reached as in [reaching a redacted owner](${REACH_POST}); a trademark claim needs the registrant and possibly UDRP.`,
            "**Whether the extension is generic or a country code.** ICANN's registrar contract covers its accredited registrars for generic extensions; country-code registries set their own rules.",
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: three lookups, then the contact" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Look up the domain's RDAP record (seconds; no fee stated).** Use ${cite("ICANN Lookup", "icannLookup")} or the registry's RDAP URL. Read the registrar entity's name and IANA Registrar ID, its abuse entity's email and phone, and the nameservers. For python.org that gave ${H.pythonRegistrar.value}, ID ${H.pythonRegistrar.ianaId}, ${H.pythonRegistrar.abuseEmail} and ${H.pythonRegistrar.abusePhone} (${cite("PIR RDAP", "rdapPythonOrg")}). The [owner guide](${OWNER_GUIDE}) explains the registrant fields.`,
            `**Read the NS record (seconds; no fee stated).** A dig query for example.com's NS record returned elliott.ns.cloudflare.com and hera.ns.cloudflare.com on ${run}. Those servers answer for the zone's records, unless a subdomain is delegated to other nameservers; for your own domain, the NS company is usually where records are changed, unless the listed servers only copy a primary run elsewhere.`,
            `**Read the A records, following any CNAME (seconds; no fee stated).** The A query for example.com returned ${exA.join(" and ")}; www.python.org is a CNAME to ${H.pythonA.wwwCname}, which returned ${pyA.length} addresses from ${pyA[0]} to ${pyA.at(-1)}. These are the IPv4 addresses visitors connect to; IPv6 (AAAA) addresses need their own IP lookup, since they can sit in a different network.`,
            `**Look up the IP's network in RDAP (seconds; no fee stated).** Query ${cite("ARIN's RDAP", "arinRdap")}; its bootstrap server sends the query to the regional registry that holds the address, and ${cite("RIPE's", "ripeRdap")} answers with an HTTP 301 redirect. Read the network range, the organization and its abuse entity. 104.20.23.154 belonged to ${H.exampleIpNet.value}, ${H.exampleIpNet.net104.split(" (")[0]}, abuse ${H.exampleIpNet.abuse} (${cite("ARIN", "arinIpCloudflare")}).`,
            `**Decide whether that network is the host or a CDN (minutes; no fee stated).** Read the network's abuse policy. ${cf()} says it doesn't host content behind its CDN and can't remove it; content stored through its Pages, Workers, Stream, Workers KV or Images products is the exception, where Cloudflare may be the host.`,
            `**Send the report to the right party and keep a copy (no fee stated; registrar records kept ${H.raaRecords.years} years).** Domain abuse goes to the registrar's abuse contact, which must confirm receipt (${cite("Registrar Accreditation Agreement", "icannRaa")} section ${H.raaAbuseContact.section}); content goes to the host or the CDN's form. The registrar must document reports and responses and keep the records for the shorter of ${H.raaRecords.years} years or the legal maximum (section ${H.raaRecords.section}).`,
          ],
        },

        { type: "h2", id: "three-lookups-two-domains", text: "The three lookups run on two domains" },
        {
          type: "p",
          text: `Each cell below is copied from a lookup run on ${run} (UTC+8; 20:15 to 20:20 UTC on ${fmtDate("2026-12-03")}) by plain request: RDAP from the registry and from ARIN, and dig over TCP to 1.1.1.1. example.com is maintained by IANA for documentation (${cite("IANA", "ianaExample")}), and python.org is a public project site; neither was chosen for its providers.`,
        },
        {
          type: "table",
          caption: `Lookup results on ${run}. Records change: the A records for example.com carried a ${H.exampleA.ttlSeconds}-second TTL in the authoritative answer.`,
          columns: ["Lookup and field", "example.com", "python.org", "Whom it lets you contact"],
          rows: [
            [
              "1. Domain RDAP: registrar entity, IANA ID, abuse entity",
              `${H.exampleRegistrar.value}, ID ${H.exampleRegistrar.ianaId}; abuse entity ${H.exampleRegistrar.abuseContact} (${cite("Verisign RDAP", "rdapExampleCom")})`,
              `${H.pythonRegistrar.value}, ID ${H.pythonRegistrar.ianaId}; abuse ${H.pythonRegistrar.abuseEmail}, ${H.pythonRegistrar.abusePhone} (${cite("PIR RDAP", "rdapPythonOrg")})`,
              `The registrar: domain-level abuse under section ${H.raaAbuseContact.section}, and the relay to a redacted registrant`,
            ],
            [
              "2. DNS: NS and A records",
              `NS ${H.exampleNs.value.toLowerCase()}; A ${H.exampleA.value}`,
              `NS ${H.pythonNs.value}; A ${H.pythonA.value}. ns-484.awsdns-60.com resolves to ${H.pythonNsIp.value}, which ARIN lists to ${H.pythonNsIp.holder} (the organization name on the record, ${cite("ARIN", "arinIpAmazon")})`,
              "The DNS operator, which serves the records; for your own domain, usually the place to change them",
            ],
            [
              "3. IP RDAP: network range, organization, abuse entity",
              `${H.exampleIpNet.value}: ${H.exampleIpNet.net104} and ${H.exampleIpNet.net172}; abuse ${H.exampleIpNet.abuse} (${cite("ARIN", "arinIpCloudflare")}, ${cite("ARIN", "arinIpCloudflare2")})`,
              `${H.pythonIpNet.value}: ${H.pythonIpNet.net}; abuse ${H.pythonIpNet.abuse} (${cite("ARIN", "arinIpFastly")})`,
              "The network serving the site: the host, or a CDN; Cloudflare forwards reports to the operator and host, and other CDNs' processes are in their own policies",
            ],
          ],
        },
        {
          type: "p",
          text: `The ${cite("registrar entry for example.com", "rdapExampleCom")} is a reserved IANA entry rather than a commercial registrar, and its abuse entity was blank, so for that domain lookup 1 names no one to write to. Both sites' addresses belonged to CDN networks, ${cite("Cloudflare", "arinIpCloudflare")} and ${cite("Fastly", "arinIpFastly")}, so lookup 3 named the company in front of the site, not where its files are kept.`,
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**The site uses a CDN's own hosting.** ${cf("Cloudflare")} lists Pages, Workers, Workers KV, Stream and Images as services where it may be the origin host and may remove content itself.`,
            `**The records change.** The A records above carried a ${H.exampleA.ttlSeconds}-second TTL, so a site can move to new addresses quickly; rerun lookups 2 and 3 on the day you report.`,
            `**The extension is a country code without RDAP.** ${cov.ccWithRdap} of ${cov.ccTlds} two-letter extensions had an RDAP server in ${cite("IANA's file", "ianaRdapBootstrap")} of ${fmtDate("2026-12-02")}; for the rest, the registry's own lookup and rules apply.`,
            `**The registrant is redacted and you need them, not the registrar.** That is a separate route with its own deadlines, covered in [reaching a redacted owner](${REACH_POST}).`,
            `**ICANN amends the contract.** The section ${H.raaDnsAbuse.section} mitigation duty is in the current text of the ${raa()}; a later amendment would change what a registrar must do.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about who hosts and who registered a site" },
        {
          type: "faq",
          items: [
            {
              question: "Is the registrar the same company as the web host?",
              answer: `Not necessarily. On ${run}, python.org's registrar was ${H.pythonRegistrar.value}, the nameserver checked resolved to an Amazon address, and its web addresses belonged to ${H.pythonIpNet.value.replace(/\.$/, "")}. Domain RDAP names the registrar; only the IP lookup names the network serving the pages.`,
            },
            {
              question: "Can the registrar take one page down, or only the whole domain?",
              answer: `A registrar acts on the domain as a whole, which takes every page offline with it. ${cite("Cloudflare's abuse policy", "cloudflareAbuse")} says content complaints are generally not properly addressed by registrars for that reason; a host can remove a single page.`,
            },
            {
              question: "Why does the IP lookup show Cloudflare and not the real host?",
              answer: "Sites using Cloudflare's proxy publish Cloudflare's addresses in their DNS, so public lookups stop there. Cloudflare says it doesn't host that content; it forwards abuse reports to the site operator and the hosting provider and gives the host the origin IP.",
            },
            {
              question: "Does the IP lookup tell me who owns the domain?",
              answer: "No. The IP lookup names the organization holding the network range, such as a host or CDN. The domain's owner is the registrant in the domain's RDAP record, often redacted, and reached through the registrar's relay or a disclosure request.",
            },
            {
              question: "WHOIS or RDAP: which lookup should I use?",
              answer: `RDAP where it exists. ${cite("ICANN", "icannRdap")} no longer requires WHOIS from generic registries and registrars except for .com, .name and .post, and ${cov.value.toLocaleString("en-US")} of ${cov.rootTlds.toLocaleString("en-US")} extensions listed an RDAP server; for IP addresses, ARIN and RIPE answer RDAP queries too.`,
            },
          ],
        },
      ],
    };
  },
};
