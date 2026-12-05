import { FACTS, cite, fmtDate, usd } from "../facts";
import { WEEKDAYS, ackLatestDay, answerLatestDay } from "../disclosure";
import type { BlogPost } from "../types";

const D = FACTS.disclosure;
const N = FACTS.namesilo;
const U = FACTS.udrp;
const OWNER_GUIDE = "/guides/how-to-find-out-who-owns-a-domain";
const UDRP_POST = "/blog/udrp-or-buy-the-domain";

export const reachDomainOwnerPost: BlogPost = {
  slug: "reach-a-domain-owner-when-whois-is-redacted",
  title: "How to reach a domain owner when WHOIS is redacted: the ICANN disclosure request and its deadlines",
  description:
    "Which route reaches a private domain owner: the registrar's relay, a disclosure request under ICANN's Registration Data Policy section 10 (acknowledged within 2 business days, answered within 30 calendar days), ICANN's RDRS, or a purchase route that needs no disclosure at all.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-03",
  status: "approved",
  approval: { by: "site owner (in chat: \"work autonomously\" / \"publish all of them now\")", date: "2026-12-03" },
  critic: { date: "2026-12-04", passes: 3, result: "clean on pass 3 (pass 1: 14 findings fixed; pass 2: 2)" },
  evidence: {
    trigger:
      "Answers to \"how long does a registrar have to respond to a disclosure request\" said there is no fixed number of days; ICANN's Registration Data Policy section 10.5 sets 2 business days to acknowledge and 30 calendar days to respond (answer-gaps-2026-12-03 item 11). Taken-name searchers (P6) need the route after the lookup, which the owner guide describes but does not walk through as a decision.",
    numbers: [
      { label: "Deadline examples by weekday of receipt", value: "Computed in lib/blog/disclosure.ts from disclosure.ackBusinessDays and responseCalendarDays", source: "data/blog-facts.json disclosure (ICANN Registration Data Policy 10.5)", date: "2026-12-03" },
    ],
    rejectedAlternatives: [
      { option: "Repeat the owner guide's RDAP field-by-field walkthrough", why: "The guide at /guides/how-to-find-out-who-owns-a-domain already covers the lookup and what each field shows; this post links to it and covers the decision after the lookup." },
      { option: "Promise that a buyer's disclosure request will be approved or refused", why: "The policy leaves the decision to the registrar's weighing of each request on its merits, and RDRS states it does not guarantee access; no official page states approval rates by request type." },
      { option: "State NameSilo's form timeline as checked today", why: "NameSilo's form returned HTTP 403 to a plain request on 3 December 2026; the 48-hour and 30-day figures are from the capture of 11 November 2026 and are dated as such." },
    ],
    artifacts: [
      "data/blog-facts.json (disclosure)",
      "lib/blog/disclosure.ts",
      "citations/tld_hubs/analysis/namemog-blog-2026-12-03/manifest.jsonl",
      "citations/tld_hubs/analysis/namemog-owner-guide-2026-11-11/manifest.jsonl",
    ],
  },
  build: () => {
    const ack = D.ackBusinessDays.value;
    const respond = D.responseCalendarDays.value;
    const monday = answerLatestDay("Monday");
    const worst = Math.max(...WEEKDAYS.map(answerLatestDay));
    const dayName = (start: number, offset: number) => WEEKDAYS[(start + offset) % 7];
    const policy = (label = "Registration Data Policy") => cite(label, "icannRdp");

    return {
      sources: [
        "icannRdp", "icannLookup", "icannRdap", "icannRdrs", "icannRdrsFaq",
        "nsRdapForm", "nsContacting", "nsWhoisPrivacy", "nsHowToBuy", "nsBrokerBlog",
        "icannUdrp", "wipoFees",
      ],
      blocks: [
        {
          type: "p",
          text: `When the owner's details are redacted, write through the email relay or web form the registrar must publish in their place (ICANN ${policy()} section ${D.relaySection.section}): the policy sets no fee for it, and the owner decides whether to answer. Getting the data itself takes a disclosure request with a legal basis, and that has fixed deadlines: the registrar must acknowledge a complete request within ${ack} business days and respond within ${respond} calendar days of acknowledging it, with the data or specific reasons for refusing (sections ${D.ackBusinessDays.section} and ${D.refusalSection.section.split(".").slice(0, 2).join(".")}). Filed on a Monday, the answer is due by day ${monday} at the latest, and by day ${worst} if it arrives on a Thursday or Friday, absent public holidays and the exceptional circumstances the policy allows.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: "Pick the first row that matches what the lookup shows and what you need. Rules are ICANN's for generic extensions such as .com; this is not legal advice.",
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "You only want to buy the domain",
              `Skip disclosure: write through the relay, use a listing's offer button, or hire a broker. Cost: the negotiated price plus any broker fee; NameSilo's blog lists ${N.brokerFees.value}, Not verified on saw.com's own pages, which could not be read.`,
              `A purchase needs the owner's agreement, not their identity. For domains registered at NameSilo, for example, its support page names a marketplace listing, a parked page's "Submit Offer" link and contacting the registrant as the routes (${cite("NameSilo support", "nsHowToBuy")}); broker fees from ${cite("NameSilo's blog", "nsBrokerBlog")}. RDRS lists "domain investor" as a request category, but the registrar balances the requestor's interest against the owner's where applicable law requires it, and RDRS doesn't guarantee access (${cite("RDRS FAQ", "icannRdrsFaq")}).`,
              "Whether the name is already listed for sale; search the marketplaces before writing.",
            ],
            [
              "The record shows an email relay or a web form",
              `Write to the owner through it. Cost: no fee stated in section ${D.relaySection.section}.`,
              `A registrar that redacts the registrant email must publish an email address or web form that reaches the owner without identifying them (${policy()} section ${D.relaySection.section}). NameSilo says it is up to the registrant whether to reply and it cannot compel them (${cite("NameSilo", "nsContacting")}).`,
              "That your message says who you are and what you want. The owner has no deadline.",
            ],
            [
              "The record names a privacy or proxy service",
              "Write to the service's forwarding address; for the customer's identity, ask the service or, for a privacy service, file a disclosure request. Cost: no fee stated for writing; each service's own disclosure terms are Not verified.",
              `For an affiliated or accredited privacy or proxy service, the registrar must publish the service's full registration data (section ${D.privacyProxySection.section}); for other services this is Not verified. Under a privacy service the customer's redacted data is subject to disclosure requests; behind a proxy service the provider is the registrant of record, and ICANN says to contact the provider (${cite("RDRS FAQ", "icannRdrsFaq")}). NameSilo's privacy shows PrivacyGuardian.org's details and a forwarding address (${cite("NameSilo", "nsWhoisPrivacy")}); whether it counts as a privacy or a proxy service under ICANN's definitions is Not verified.`,
              "The registrant name field. A proxy service puts its own name there, unredacted; under a privacy service the registrant is the customer, whose name may be shown redacted. If the field doesn't settle it, ask the service which it is.",
            ],
            [
              "You have a legal claim (a trademark, fraud, a lawsuit) and need the registrant's identity",
              `File a disclosure request through the process the registrar links from its homepage. Cost: no fee appears in the policy or on NameSilo's form; acknowledgement within ${ack} business days, answer within ${respond} calendar days.`,
              `Sections ${D.homepageLinkSection.section}, ${D.requestContents.section}, ${D.ackBusinessDays.section} and ${D.refusalSection.section} of the ${policy()}. NameSilo's form says it acknowledges within ${D.nsAckHours.value} hours and gives a final answer within ${D.nsAckHours.responseDays} calendar days of receipt (${cite("NameSilo form", "nsRdapForm")}, checked ${fmtDate(FACTS.sources.nsRdapForm.checked)}).`,
              "Your evidence of the legal right and the exact data elements you need. The registrar considers each request on its merits and, where applicable, weighs it against the owner's rights.",
            ],
            [
              "The registrar takes part in ICANN's RDRS",
              "File through RDRS. Cost: an ICANN account; RDRS doesn't guarantee disclosure.",
              `ICANN's FAQ calls RDRS a proof of concept that routes requests to participating registrars in one standard format; participation is voluntary, disclosure happens outside RDRS and the registrar decides (${cite("ICANN RDRS", "icannRdrs")}, ${cite("RDRS FAQ", "icannRdrsFaq")}).`,
              `The registrar's own disclosure page. If it requires its own form, as NameSilo's does, use that: whether the section ${D.ackBusinessDays.section} deadlines run on an RDRS request to such a registrar is Not verified. RDRS says at the start whether the registrar participates; country-code domains aren't supported.`,
            ],
            [
              "The domain uses your trademark in bad faith",
              `Consider a UDRP complaint instead (see [UDRP or buy it](${UDRP_POST})). Cost: ${usd(U.wipoSingle1to5.value)} at WIPO for 1 to 5 domains and one panelist.`,
              `The complainant must prove all ${U.elements.value} elements of paragraph ${U.elements.paragraph} (${cite("UDRP", "icannUdrp")}); fee from ${cite("WIPO's schedule", "wipoFees")}.`,
              "The domain's creation date against your trademark's date, and legal advice.",
            ],
            [
              "An emergency: a threat to life, serious injury, critical infrastructure or child exploitation",
              `Contact the registrar directly; don't rely on RDRS's Expedited option. Cost: none stated. Only an Authenticated Requestor can file an Urgent Request, which must be acknowledged within ${D.urgentHours.value} hours and answered within ${D.urgentHours.responseHours}, absent exceptional circumstances.`,
              `Section ${D.urgentHours.section} of the ${policy()} sets the urgent timeline, with an extension for exceptional circumstances capped at ${D.urgentHours.maxHours} hours from receipt; ICANN's ${cite("RDRS FAQ", "icannRdrsFaq")} says to contact the registrar directly in these situations.`,
              `Whether you are an Authenticated Requestor: law enforcement or a trusted or competent authority, authenticated under ICANN policy. Whether that authentication is in operation is Not verified; ICANN's ${cite("RDRS page", "icannRdrs")} describes a law enforcement authentication proof of concept with community work from July 2026.`,
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**The registrar and the contact fields.** ${cite("ICANN Lookup", "icannLookup")} shows the registrar and whether the email field holds a relay address, a web form or a privacy service. The [owner guide](${OWNER_GUIDE}) explains each field.`,
            "**Why you need the data.** Buying the name doesn't need it; a legal claim might. The request has to state your legal rights and the specific rationale, and the registrar considers each request on its merits.",
            `**Which data elements.** Section ${D.requestContents.section} of the ${policy()} asks for a list of the data element values you want, for example the registrant name or phone.`,
            "**Whether it is a generic extension.** The policy binds ICANN-accredited registrars and generic registries; country-code domains follow their registry's rules, and RDRS doesn't cover them.",
            `**Your deadline.** Expect up to ${worst} calendar days from receipt when no public holiday intervenes (${policy("policy sections")} ${D.ackBusinessDays.section} and ${D.refusalSection.section.split(".").slice(0, 2).join(".")}); the policy allows longer in exceptional circumstances, with no stated cap. A purchase by relay or listing has no fixed timeline at all.`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: from lookup to an answer" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Look the domain up (no fee stated).** Use ${cite("ICANN Lookup", "icannLookup")}. RDAP has replaced WHOIS for generic extensions: since ${fmtDate(D.whoisSunset.value)} registries and registrars no longer have to run WHOIS, except for .com, .name and .post (${cite("ICANN RDAP", "icannRdap")}).`,
            `**Write through the relay (no fee stated; no reply deadline).** Say who you are, what you want and how to reach you. Keep a copy: the registrar logs only that the relay happened, not what it said (${policy(`section ${D.relayLogSection.section}`)}).`,
            "**Check for a listing or an offer form (no fee stated for an offer).** If the name is for sale, the marketplace or the parked page reaches the owner without any disclosure.",
            `**Prepare the request (at least ${D.requestContents.items} parts).** ${policy(`Section ${D.requestContents.section}`)} sets the minimum: your identity, meaning your contact details, whether you are an individual or what type of business, and a power of attorney if you act for someone; the data elements you want; your legal rights and the specific basis; a good-faith affirmation; and an agreement to process the data lawfully. A registrar's form may ask for more.`,
            `**File through the process the registrar's homepage links to (acknowledged within ${ack} business days).** Section ${D.homepageLinkSection.section} requires every registrar to link from its homepage to its disclosure process, with the format, how it replies and its timeline, and the deadlines apply to requests in that format. NameSilo takes requests only through its online form (${cite("NameSilo form", "nsRdapForm")}). RDRS is an alternative only where the registrar's own process doesn't require its form.`,
            `**Wait for the answer (${respond} calendar days from acknowledgement).** The reply either provides the data or explains the specific reasons for refusing it, including, where applicable, how the owner's rights were weighed against yours (${policy(`section ${D.refusalSection.section}`)}).`,
            `**If the deadline passes or the refusal gives no reasons, complain to ICANN (no fee stated).** ICANN Contractual Compliance takes complaints that a registrar didn't respond or didn't follow the requirements; it doesn't re-examine the disclosure decision itself (${cite("RDRS FAQ", "icannRdrsFaq")}). A refused requestor can also file a new request with more information.`,
          ],
        },

        { type: "h2", id: "deadlines-by-day", text: "Deadlines by the day you file" },
        {
          type: "p",
          text: `Under the ${policy()}, day 0 is the day the registrar receives a complete request. The acknowledgement is due by the end of the ${ack === 2 ? "second" : `${ack}th`} business day after it, and the answer ${respond} calendar days after the acknowledgement, so an early acknowledgement brings the answer date forward. The table assumes the acknowledgement comes on its last allowed day and no public holiday falls in between.`,
        },
        {
          type: "table",
          caption: `Computed from section ${D.ackBusinessDays.section} of ICANN's ${policy()}: latest acknowledgement and answer, counted in calendar days from receipt (Monday to Friday as business days, no public holidays).`,
          columns: ["Request received on", "Acknowledged by", `Answer due by`],
          rows: WEEKDAYS.map((day, i) => [day, `${dayName(i, ackLatestDay(day))} (day ${ackLatestDay(day)})`, `Day ${answerLatestDay(day)}`]),
        },
        {
          type: "p",
          text: `NameSilo's form, as captured on ${fmtDate(FACTS.sources.nsRdapForm.checked)}, sets ${D.nsAckHours.value} hours to acknowledge and ${D.nsAckHours.responseDays} calendar days from receipt for a final answer, which is inside the ${policy("policy's limits")} on any weekday. Urgent Requests from Authenticated Requestors (law enforcement or a trusted or competent authority) run on hours instead: ${D.urgentHours.value} to acknowledge, ${D.urgentHours.responseHours} to respond, and with an extension for exceptional circumstances no more than ${D.urgentHours.maxHours} from receipt.`,
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**An incomplete request.** The deadlines apply to requests that meet the registrar's required format, and a registrar may deny repetitive or incomplete requests from abusive requestors (${policy(`section ${D.abusiveSection.section}`)}).`,
            `**Exceptional circumstances.** ${policy(`Section ${D.ackBusinessDays.section}`)} allows the ${respond}-day limit to stretch \"absent exceptional circumstances\"; the policy doesn't define them for standard requests.`,
            "**A country-code domain.** .uk, .de, .io and other country-code extensions aren't bound by ICANN's policy or covered by RDRS; ask the registry how it handles requests.",
            `**A policy revision.** ICANN revised the policy on ${fmtDate(D.policyEffective.revised)} to add the urgent timeline, and the Board has directed ICANN to keep RDRS running for up to ${D.rdrsContinued.years} more years after the pilot ended in November 2025 while policy work continues (${cite("ICANN RDRS", "icannRdrs")}).`,
            `**The domain moves.** RDRS lists a transfer to another registrar as a reason a request can be denied (${cite("RDRS FAQ", "icannRdrsFaq")}); file again with the new registrar.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about reaching a domain owner" },
        {
          type: "faq",
          items: [
            {
              question: "Is there a fixed deadline for a registrar to answer a disclosure request?",
              answer: `Yes. Section ${D.ackBusinessDays.section} of ICANN's ${policy()} requires acknowledgement of a properly formed request within ${ack} business days of receipt and a response within ${respond} calendar days of acknowledgement, absent exceptional circumstances. The response is either the data or the specific reasons for refusing it.`,
            },
            {
              question: "Can I file a disclosure request because I want to buy the domain?",
              answer: "You can file, but the request must state your legal rights and the specific basis for it, and the registrar considers it on its merits, weighing it against the owner's rights where the law requires. To buy, the relay, a listing's offer button or a broker reaches the owner without that test.",
            },
            {
              question: "RDRS or the registrar's own form: which should I use?",
              answer: `Start with the process the registrar links from its homepage, which section ${D.homepageLinkSection.section} requires; if it demands its own form, as NameSilo's does, use it. RDRS, an ICANN proof of concept with tracking and templates, suits participating registrars without that requirement; it doesn't guarantee disclosure.`,
            },
            {
              question: "Privacy service or proxy service: what can a disclosure request reveal?",
              answer: "Under a privacy service the owner is still the registrant, and their redacted details are subject to disclosure requests. Under a proxy service the provider is the registrant of record and its details are already public; for its customer, ICANN says to ask the provider directly.",
            },
            {
              question: "What can I do if the registrar refuses?",
              answer: "A refusal must give the specific reasons and, where applicable, explain how the owner's rights were weighed against yours. You can submit a new request with more information; if the reply was late or gave no reasons, ICANN Contractual Compliance takes complaints but doesn't re-examine the decision.",
            },
          ],
        },
      ],
    };
  },
};
