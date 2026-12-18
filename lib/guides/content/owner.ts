import type { Guide } from "../guides";
import { SRC, fmtDate, toLinks, type Source } from "../facts";

const a = (label: string, s: Source) => `[${label}](${s.url})`;
const d = (s: Source) => fmtDate(s.checked);

const HISTORY = "how-to-check-a-used-domains-history-before-buying";

export const OWNER_GUIDE: Guide = {
  slug: "how-to-find-out-who-owns-a-domain",
  question: "How to find out who owns a domain name (WHOIS, RDAP and .de)",
  metaTitle: "Who Owns a Domain? WHOIS/RDAP Owner Lookup, .de Included",
  metaDescription:
    "Find a domain's owner with ICANN Lookup (RDAP) or DENIC's .de query. What each shows, why private owners are hidden, and how to reach or request the owner.",
  answer: [
    `To find out who owns a domain, look it up in ${a("ICANN Lookup", SRC.icannLookup)} for .com, .net, .org and other generic domains, or in ${a("DENIC's domain query", SRC.denicWhois)} for .de: both are free and show the registrar (or DENIC member), the registration dates and, when the owner is a company or has agreed to publication, the owner's name. A private owner is usually hidden: ICANN's Registration Data Policy makes a registrar that redacts remove the owner's name, street, postal code and phone, and for .de DENIC keeps the data of private persons out of the public query for data-protection reasons.`,
    `When the owner is hidden, you have three routes: message them through the email relay or web form in the record, ask for the data with a legal basis (a disclosure request to the registrar, answered within 30 calendar days, or for .de ${a("DENIC's request forms", SRC.denicThirdParty)} for name and trademark holders, authorities, creditors and insolvency administrators), or, if you want to buy, look for a marketplace listing or an offer form, or use a broker. Some country-code domains can't use privacy at all: NameSilo, for example, does not allow it on .us or .in (${a("NameSilo: WHOIS Privacy", SRC.nsWhoisPrivacy)}).`,
    "This guide shows what a lookup reveals for each type of domain, how to trace ownership using RDAP, DNS and historical records, and how registrars protect (or expose) your own ownership data.",
  ],
  datePublished: "2026-11-12",
  dateModified: "2026-12-19",
  shortVersion: {
    heading: "The short version",
    caption: `What each method reveals for a .com, .net or .org today, per ICANN policy (checked ${d(SRC.icannRdp)}) and the DNS and Certificate Transparency standards.`,
    columns: ["Method", "Registrar, dates & status", "Owner's name & address", "A way to reach the owner"],
    rows: [
      ["RDAP (ICANN Lookup)", "✓", "Only if not redacted, or the owner consented to publication", "✓ (email or web form the registrar must publish when it redacts the email)"],
      ["Legacy WHOIS", "✓ where still offered (required only for .com, .name and .post since 28 January 2025)", "Same redaction rules as RDAP", "Same as RDAP"],
      ["DNS, MX and TLS certificate clues", "✗ (nameservers only)", "✗", "✗ (shows who hosts the site and mail, and which certificates were issued)"],
      ["Disclosure request (ICANN policy, section 10)", "Not needed", "✓ if the registrar approves; it can refuse with reasons", "Acknowledged within 2 business days, answered within 30 calendar days"],
    ],
    picks: [
      "RDAP is for everyone and comes first: it is free, instant and tells you the registrar, expiry date and relay; it isn't for identifying a private owner.",
      "Legacy WHOIS is for old scripts and the .com, .name and .post registries that still run it; it isn't for anything RDAP can't already show.",
      "DNS, MX and certificate clues are for finding who hosts the site or email when the record is private; they aren't for naming the owner.",
      "A disclosure request is for people with a legal basis, such as a trademark or abuse complaint; it isn't for buyers, who should use the relay, a marketplace listing or a broker.",
    ],
  },
  sections: [
    {
      heading: "What does a domain owner lookup show for each type of domain?",
      paragraphs: [
        `What a lookup shows depends on the extension and on who holds the domain. Generic domains such as .com follow ICANN's ${a("Registration Data Policy", SRC.icannRdp)}; .de follows ${a("DENIC's rules", SRC.denicWhois)}, which separate legal entities (companies, registered associations, foundations, public bodies) from natural persons.`,
      ],
      table: {
        heading: "What a domain owner lookup shows",
        caption: `Per ICANN's Registration Data Policy (checked ${d(SRC.icannRdp)}) and DENIC's whois service page (checked ${d(SRC.denicWhois)}).`,
        columns: ["Domain and holder", "Owner's name in the lookup", "How to reach the owner", "How to get hidden data"],
        rows: [
          [".com, .net, .org: private person", "Redacted; state and country often shown", "Email relay or web form in the record", "Disclosure request to the registrar (answer within 30 days) or ICANN's RDRS"],
          [".com, .net, .org: privacy service", "The privacy service's name", "The service's forwarding address", "Disclosure request to the registrar"],
          [".com, .net, .org: company that consents", "Organization name", "Contact in the record", "Shown in the lookup"],
          [".de: private person", "Hidden for data protection; registration date and DENIC member shown", "General Request and Abuse contacts kept by the provider", "DENIC request form, with a name or trademark right, as an authority, creditor or insolvency administrator"],
          [".de: company, association or other legal entity", "Name and address, email and phone", "Holder's email and phone", "Shown in the lookup"],
          [".de via RDAP or whois.denic.de (port 43)", "Status, technical data and date of last change", "Use the web domain query", "As for the web query"],
        ],
      },
    },
    {
      heading: "How do I find out who owns a .de domain?",
      faq: true,
      paragraphs: [
        `To find out who owns a .de domain, enter it in ${a("DENIC's domain query", SRC.denicWhois)} (webwhois.denic.de). For a domain held by a company, registered association or other legal entity, it shows the holder's name and address, email address and phone number, the registration date and the managing DENIC member; for a domain held by a private person it shows only the registration date and the DENIC member, because personal holder data stays protected under the GDPR.`,
        `For a private holder, DENIC gives out the holder's details only on an individual request in set cases: owners of a name or trademark right the domain may infringe, public authorities acting in their legal powers, creditors with an enforceable title, and insolvency administrators, each through DENIC's own form (${a("DENIC: third-party requests", SRC.denicThirdParty)}, checked ${d(SRC.denicThirdParty)}). If a website's content is illegal and affects you personally, DENIC asks for a written explanation with evidence to whois@denic.de; in all other cases it says it will normally give no information.`,
        "For a .de website, the operator is usually named in the site's imprint (Impressum), and DENIC points there first; the holder of the domain is not necessarily the operator of the website. DENIC's RDAP service and whois.denic.de on port 43 return only the status, technical data and the date of the last change. A holder can view their own stored data through a personal, time-limited link requested in the domain query.",
      ],
    },
    {
      heading: "How do I look up who owns a domain?",
      paragraphs: [
        `To look up who owns a domain, enter the domain name in ${a("ICANN Lookup", SRC.icannLookup)}, the free RDAP client that ICANN runs in the browser (${a("ICANN: Information for RDAP Users", SRC.icannRdapUsers)}). Many registrars, including [NameSilo](https://www.namesilo.com/whois), also offer a lookup form on their own site, and ICANN publishes an open-source command-line RDAP client for checking many domains at once.`,
        "For a .com, the lookup draws on two sources. The registry, Verisign, holds the registrar, the dates and the status codes. The registrar holds the owner's contact record and publishes it, with any redactions, on its own RDAP server; the registry's record links to it.",
      ],
    },
    {
      heading: "What replaced WHOIS?",
      faq: true,
      paragraphs: [
        `RDAP, the Registration Data Access Protocol, replaced WHOIS for generic top-level domains such as .com, .net and .org. ICANN says all gTLD registries and registrars must provide RDAP, and that as of 28 January 2025 they are no longer required to provide WHOIS, except for .com, .name and .post (${a("ICANN: RDAP", SRC.icannRdap)}).`,
        "RDAP returns the same kind of data as WHOIS in a standard, machine-readable format, and it shows which fields were redacted rather than leaving them blank.",
      ],
    },
    {
      heading: "When did ICANN stop requiring registrars to provide WHOIS?",
      faq: true,
      paragraphs: [
        `ICANN stopped requiring gTLD registries and registrars to provide WHOIS on 28 January 2025, except for .com, .name and .post; from that date RDAP is the required service (${a("ICANN: RDAP", SRC.icannRdap)}, checked ${d(SRC.icannRdap)}).`,
      ],
    },
    {
      heading: "Why is the domain owner's name hidden or redacted?",
      paragraphs: [
        `The owner's name is hidden for one of two reasons: the registrar redacted it under ICANN's Registration Data Policy, or the owner uses a privacy or proxy service. Under the policy, which took effect on 21 August 2025, a registrar that redacts personal data must remove the registrant's name, street, postal code and phone number from public output and mark them as redacted (${a("ICANN Registration Data Policy", SRC.icannRdp)}, section 9.2). The registrant's state or province and country are not on that must-redact list, so they often still appear, and the city may or may not.`,
        `When an owner uses a privacy or proxy service, the record shows the service's details instead of the owner's (section 9.2.5 of the same policy). At NameSilo, for example, private domains show PrivacyGuardian.org's name, address and phone number, and a unique @privacyguardian.org email address that forwards to the owner (${a("NameSilo: WHOIS Privacy", SRC.nsWhoisPrivacy)}).`,
        "An owner can choose to publish their details. The policy requires registrars to offer registrants the option to consent to publication, and an organization name is published when the registrant agrees to it.",
      ],
    },
    {
      heading: "How do I contact a domain owner whose details are private?",
      faq: true,
      paragraphs: [
        "To contact a domain owner whose details are private, use the email address or web form shown in the record's email field. ICANN's Registration Data Policy requires a registrar that redacts the owner's email to publish an email address or a link to a web form that reaches the owner without revealing who they are (section 9.2.3).",
        `On a NameSilo domain with privacy turned on, that is an @privacyguardian.org address unique to the owner's account, and mail sent to it is forwarded to the owner (${a("NameSilo: WHOIS Privacy", SRC.nsWhoisPrivacy)}); Cloudflare offers a web form that forwards your message to the registrant (${a("Cloudflare: WHOIS redaction", SRC.cfRedaction)}). Write a short message that says who you are and what you want, because the owner decides whether to reply. NameSilo states that it cannot make a registrant respond (${a("NameSilo: Contacting Registrants", SRC.nsContacting)}), and the same applies at other registrars.`,
        `Do not contact the registrar to ask who the owner is. The registrar manages the registration but is not the owner, and NameSilo, for example, asks people not to contact it to help them acquire a domain registered there (${a("NameSilo: How to buy domains registered with NameSilo", SRC.nsHowToBuy)}).`,
      ],
    },
    {
      heading: "Can I get the real name and address of a private domain owner?",
      paragraphs: [
        `You can ask for the owner's non-public data by filing a disclosure request with the registrar, but the registrar decides whether to release it. Under ICANN's Registration Data Policy (section 10), each registrar must link from its homepage to its disclosure process. A request must identify you, list the data you want, state your legal rights and the reason for the request, and affirm that it is made in good faith. The registrar must acknowledge a complete request within two business days and respond within 30 calendar days, either with the data or with the specific reasons for refusing it.`,
        `NameSilo takes these requests through its ${a("RDAP Disclosure Request Form", SRC.nsRdapForm)}. As of 11 November 2026, the form says NameSilo acknowledges a request within 48 hours and gives a final answer within 30 calendar days, by email. Cloudflare takes them by email at whoisrequest@cloudflare.com (${a("Cloudflare: WHOIS requests", SRC.cfWhoisRequests)}).`,
        `ICANN also runs the ${a("Registration Data Request Service (RDRS)", SRC.icannRdrs)}, a free central form that sends requests to participating registrars.`,
        "A disclosure request asks the registrar to weigh your stated legal basis against the owner's privacy rights, and it can be refused. If you only want to buy the domain, the owner's contact relay, a marketplace listing or a broker does not depend on that decision.",
      ],
    },
    {
      heading: "How long does a registrar have to respond to a request to disclose a private domain owner's details?",
      faq: true,
      paragraphs: [
        `A registrar must respond to a complete disclosure request within 30 calendar days of acknowledging it, absent exceptional circumstances, and must acknowledge it within two business days, under section 10.5 of ICANN's ${a("Registration Data Policy", SRC.icannRdp)}. The response must either provide the requested data or give the specific reasons for refusing it (section 10.6).`,
      ],
    },
    {
      heading: "What is ICANN's RDRS for domain registration data?",
      faq: true,
      paragraphs: [
        `RDRS, the Registration Data Request Service, is ICANN's free central form for requesting non-public gTLD registration data from participating registrars. ICANN describes it as a path for consumer protection advocates, cybersecurity specialists, government officials, intellectual property professionals, law enforcement and others with a legitimate interest; it requires an ICANN account, and the ICANN Board has directed ICANN to keep running it for up to two additional years after the pilot ended in November 2025 (${a("ICANN: RDRS", SRC.icannRdrs)}, checked ${d(SRC.icannRdrs)}).`,
      ],
    },
    {
      heading: "Does NameSilo charge for WHOIS privacy?",
      faq: true,
      paragraphs: [
        `No. NameSilo provides WHOIS privacy free of charge through PrivacyGuardian.org, except where privacy isn't allowed: .us, .in and .tickets domains, and .ca domains, where individuals' details can still be hidden (${a("NameSilo: WHOIS Privacy", SRC.nsWhoisPrivacy)}, checked ${d(SRC.nsWhoisPrivacy)}).`,
      ],
    },
    {
      heading: "What can DNS, email and certificate records tell me about a private domain?",
      paragraphs: [
        `DNS and certificate records can't name the owner, but they show who runs the domain's services. The nameservers (in DNS and in the RDAP record) show the DNS host, MX records name the mail servers that accept email for the domain (${a("RFC 1035", SRC.rfc1035)}), and Certificate Transparency logs publicly record TLS certificates issued for the domain and its subdomains (${a("RFC 9162", SRC.rfc9162)}).`,
        `For past ownership, archived copies of the site in the [Internet Archive Wayback Machine](https://web.archive.org/) can show who used the domain before; the [guide to checking a used domain's history](/guides/${HISTORY}) covers what to look for.`,
      ],
    },
    {
      heading: "What can I do if the owner doesn't reply?",
      paragraphs: [
        `If the owner doesn't reply, check whether the domain is listed for sale, visit the domain to look for an offer form, or ask a broker to contact the owner for you. NameSilo suggests the same order for domains registered with it: search its Marketplace, look for a "Submit Offer" link on a parked page, and otherwise contact the registrant through WHOIS (${a("NameSilo: How to buy domains registered with NameSilo", SRC.nsHowToBuy)}).`,
        "If none of these work, note the expiry date from the lookup and decide whether to backorder the domain or pick an alternative. The [guide to what to do when a domain name is taken](/guides/alternatives-when-the-domain-name-you-want-is-taken) covers buying, brokers, backorders, ICANN's expiry timeline and UDRP complaints.",
      ],
    },
  ],
  example: {
    heading: "Worked example: what a private .com record shows",
    intro:
      "We looked up namemog.com on 11 November 2026 through the Verisign registry RDAP server and NameSilo's registrar RDAP server. The domain uses NameSilo's free privacy service, so the record shows the privacy service rather than the owner.",
    table: {
      heading: "RDAP record for namemog.com",
      caption: "Public RDAP responses retrieved 11 November 2026. Registry data from rdap.verisign.com; contact data from rdap.namesilo.com.",
      columns: ["Field", "What the lookup showed", "Source"],
      rows: [
        ["Registrar", "NameSilo, LLC", "Registry and registrar"],
        ["Created / expires", "3 June 2026 / 3 June 2027", "Registry"],
        ["Status", "client transfer prohibited (a transfer lock)", "Registry"],
        ["Registrant name", "\"Privacy User #\" followed by a number", "Registrar"],
        ["Registrant organization", "See PrivacyGuardian.org", "Registrar"],
        ["Registrant email", "A unique @privacyguardian.org address that forwards to the owner", "Registrar"],
        ["Registrant address and phone", "PrivacyGuardian.org's address in Phoenix, Arizona, and its phone number", "Registrar"],
        ["Abuse contact", "abuse@namesilo.com", "Registrar"],
      ],
    },
    verdict:
      "The lookup tells you where namemog.com is registered, when it expires and how to send its owner a message, but not the owner's name. Records at other registrars differ in detail but follow the same ICANN rules.",
  },
  registrarTable: {
    heading: "How do registrars protect your own ownership data?",
    intro:
      "The same rules apply in reverse when you own a domain. This table uses the same six checks for each registrar, including NameSilo. ✓ means an official page states it.",
    caption: "Rows in alphabetical order. Each cell comes from the official page listed under the table, with the date we checked it.",
    placement: "afterExample",
    columns: [
      { key: "freePrivacy", label: "Free WHOIS/RDAP privacy", caption: "your details hidden at no charge" },
      { key: "privacyExceptions", label: "Where privacy isn't allowed", caption: "TLDs the registrar names" },
      { key: "ownerRelay", label: "Contact relay", caption: "how others reach you without your address" },
      { key: "disclosureWorkflow", label: "Disclosure-request workflow", caption: "published section 10 process" },
      { key: "postLoginCheckEdits", label: "Extra check before WHOIS or nameserver edits after login", caption: "stops a hijacked session" },
      { key: "twoFactor", label: "Authenticator-app 2FA, and SMS", caption: "how you sign in" },
    ],
  },
  closing: [
    {
      heading: "Main differences",
      paragraphs: [
        "Price isn't the difference: all five registrars show free privacy or redaction (Namecheap checked on its .com page only). The differences are in the exceptions, the relay, the disclosure process and account security.",
        "Cloudflare and NameSilo publish a section 10 disclosure process and a contact relay on their official pages. Cloudflare's privacy is redaction rather than a proxy service.",
        "After login, NameSilo's free Domain Defender asks up to 5 security questions before any domain change; Dynadot's Account Lock asks for identity before unlocking domains or changing account details; Cloudflare's equivalent, Custom Domain Protection, is Enterprise only. NameSilo's 2FA is app-only with no SMS option, Dynadot also offers SMS, and Cloudflare and Porkbun support hardware security keys.",
      ],
    },
    {
      heading: "Bottom line",
      paragraphs: [
        "To find an owner, start with ICANN Lookup, use the relay, and file a disclosure request only if you have a legal basis; the registrar has 30 calendar days to answer. To protect your own record, compare privacy exceptions and post-login protection rather than privacy price, which is free at all five.",
      ],
    },
  ],
  conditions: {
    heading: "When this answer changes",
    paragraphs: [
      `The rules on this page apply to generic top-level domains such as .com, .net and .org, which follow ICANN policy. Country-code domains follow their registry's rules: for example, NameSilo does not allow WHOIS privacy on .us, .in or .tickets domains, and .ca domains cannot use privacy, although the details of individual .ca owners can be hidden (${a("NameSilo: WHOIS Privacy", SRC.nsWhoisPrivacy)}).`,
      `For .de, DENIC's own rules apply: holder data of legal entities is public in the domain query and that of natural persons is not (${a("DENIC whois service", SRC.denicWhois)}, checked ${d(SRC.denicWhois)}).`,
      "Registrars may redact more than ICANN requires, and some publish more when the owner consents, so two domains with the same extension can show different amounts of data. RDRS only reaches registrars that take part in it; for others, use the registrar's own disclosure process. Policy details and registrar capabilities on this page were checked on the dates shown.",
    ],
  },
  nextStep: {
    text: "If the owner won't sell, enter the name or a description of your business to see which variations and other extensions are available, with their NameSilo prices and scores.",
    links: [{ href: "/", label: "Search available alternatives" }],
  },
  faqs: [
    {
      q: "Can I find out who owns a domain for free?",
      a: "Yes. ICANN Lookup (RDAP) and DENIC's .de domain query are free and show the registrar or DENIC member, the dates and the status. The owner's name appears only for companies and other organizations that publish it; for a private owner you get a relay address, and the real details only through a disclosure request with a legal basis.",
    },
    {
      q: "Why does the lookup show the registrar but not the owner?",
      a: "Because the owner is a private person or uses a privacy service. ICANN's Registration Data Policy makes a registrar that redacts remove the owner's name, street, postal code and phone number; for .de, DENIC publishes holder data only for legal entities. The registrar manages the registration; it is not the owner.",
    },
    {
      q: "Is the owner of a .de domain the same as the website operator?",
      a: "Not necessarily. DENIC notes that the domain holder is not always the operator of the website. For a .de website, the operator is usually named in the imprint (Impressum); DENIC's own holder data for a private person is released only on a request in the cases its forms set out.",
    },
  ],
  sources: toLinks([
    SRC.icannLookup,
    SRC.icannRdap,
    SRC.icannRdapUsers,
    SRC.icannRdp,
    SRC.icannRdrs,
    SRC.rfc1035,
    SRC.rfc9162,
    SRC.nsWhoisPrivacy,
    SRC.nsRdapForm,
    SRC.nsContacting,
    SRC.nsHowToBuy,
    SRC.cfRedaction,
    SRC.cfWhoisRequests,
    SRC.verisignRdapNamemog,
    SRC.denicWhois,
    SRC.denicThirdParty,
  ]),
  related: [
    "alternatives-when-the-domain-name-you-want-is-taken",
    HISTORY,
    "how-to-find-a-domain-name-similar-to-a-taken-one",
  ],
};
