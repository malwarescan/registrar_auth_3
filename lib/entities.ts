import { OPERATOR } from "@/lib/site";

/**
 * Organizations a post may name, for the Article's JSON-LD `mentions`. sameAs holds only Wikipedia and
 * Wikidata pages checked to exist and to describe this organization (Wikipedia REST summary, 5 December 2026).
 * No sameAs where none was found or the article is about a different company (e.g. "Atom.com").
 */
export type Entity = { name: string; url: string; sameAs?: string[]; match: RegExp };

const wiki = (title: string, qid: string) => [`https://en.wikipedia.org/wiki/${title}`, `https://www.wikidata.org/wiki/${qid}`];

export const ENTITIES: Entity[] = [
  { name: OPERATOR.name, url: OPERATOR.url, sameAs: wiki("NameSilo", "Q96394806"), match: /\bNameSilo\b/ },
  { name: "Saw.com", url: "https://saw.com/", match: /\bSaw(\.com)?\b|\bSAW\b/ },
  { name: "Escrow.com", url: "https://www.escrow.com/", sameAs: wiki("Escrow.com", "Q18210179"), match: /\bEscrow\.com\b/ },
  { name: "Sedo", url: "https://sedo.com/", sameAs: wiki("Sedo", "Q963064"), match: /\bSedo(MLS)?\b/ },
  { name: "Afternic", url: "https://www.afternic.com/", match: /\bAfternic\b/ },
  { name: "Dan.com", url: "https://dan.com/", match: /\bDan\.com\b/i },
  { name: "Atom", url: "https://www.atom.com/", match: /\bAtom(Pay)?\b/ },
  { name: "Dynadot", url: "https://www.dynadot.com/", sameAs: wiki("Dynadot", "Q5318881"), match: /\bDynadot\b/ },
  { name: "DropCatch", url: "https://www.dropcatch.com/", match: /\bDropCatch\b/ },
  { name: "GoDaddy", url: "https://www.godaddy.com/", sameAs: wiki("GoDaddy", "Q1416215"), match: /\bGoDaddy\b/ },
  { name: "ICANN", url: "https://www.icann.org/", sameAs: wiki("ICANN", "Q485750"), match: /\bICANN\b/ },
  { name: "World Intellectual Property Organization", url: "https://www.wipo.int/", sameAs: wiki("World_Intellectual_Property_Organization", "Q177773"), match: /\bWIPO\b/ },
  { name: "Internet Assigned Numbers Authority", url: "https://www.iana.org/", sameAs: wiki("Internet_Assigned_Numbers_Authority", "Q242540"), match: /\bIANA\b/ },
  { name: "Verisign", url: "https://www.verisign.com/", sameAs: wiki("Verisign", "Q734338"), match: /\bVerisign\b/ },
  { name: "Google", url: "https://www.google.com/", sameAs: wiki("Google", "Q95"), match: /\bGoogle\b/ },
  { name: "Cloudflare", url: "https://www.cloudflare.com/", sameAs: wiki("Cloudflare", "Q4778915"), match: /\bCloudflare\b/ },
  { name: "Radix", url: "https://radix.website/", match: /\bRadix\b/ },
  { name: "Identity Digital", url: "https://www.identity.digital/", sameAs: wiki("Identity_Digital", "Q113297915"), match: /\bIdentity Digital\b/ },
  { name: "Palo Alto Networks", url: "https://www.paloaltonetworks.com/", sameAs: wiki("Palo_Alto_Networks", "Q7128508"), match: /\bPalo Alto\b/ },
  { name: "American Registry for Internet Numbers", url: "https://www.arin.net/", sameAs: wiki("American_Registry_for_Internet_Numbers", "Q282503"), match: /\bARIN\b/ },
  { name: "RIPE NCC", url: "https://www.ripe.net/", sameAs: wiki("RIPE_NCC", "Q1504968"), match: /\bRIPE\b/ },
  { name: "MarkMonitor", url: "https://www.markmonitor.com/", sameAs: wiki("MarkMonitor", "Q892898"), match: /\bMarkMonitor\b/ },
  { name: "CSC", url: "https://www.cscglobal.com/", sameAs: wiki("Corporation_Service_Company", "Q2997677"), match: /\bCSC\b/ },
  { name: "Com Laude", url: "https://comlaude.com/", match: /\bCom Laude\b/ },
  { name: "Public Interest Registry", url: "https://pir.org/", sameAs: wiki("Public_Interest_Registry", "Q476770"), match: /\bPublic Interest Registry\b/ },
  { name: "PrivacyGuardian.org", url: "https://www.privacyguardian.org/", match: /\bPrivacyGuardian\.org\b/ },
  { name: "Contact Privacy", url: "https://www.contactprivacy.com/", match: /\bContact Privacy\b/ },
  { name: "Amazon Web Services", url: "https://aws.amazon.com/", sameAs: wiki("Amazon_Web_Services", "Q456157"), match: /\bAmazon\b|\bAWS\b/ },
  { name: "Fastly", url: "https://www.fastly.com/", match: /\bFastly\b/ },
  { name: "catch.club", url: "https://catch.club/", match: /\bcatch\.club\b/i },
  { name: "DNJournal", url: "https://www.dnjournal.com/", match: /\bDNJournal\b/ },
  { name: "Bodis", url: "https://www.bodis.com/", match: /\bBodis\b/ },
  { name: "MediaOptions", url: "https://mediaoptions.com/", match: /\bMediaOptions\b/ },
  { name: "Brannans", url: "https://www.brannans.com/", match: /\bBrannans\b/ },
  { name: "Grit Brokerage", url: "https://www.gritbrokerage.com/", match: /\bGrit Brokerage\b/ },
  { name: "Hilco Digital Assets", url: "https://www.hilcodigital.com/", match: /\bHilco Digital Assets\b/ },
  { name: "VPN.com", url: "https://www.vpn.com/", match: /\bVPN\.com\b/ },
  { name: "Westmore", url: "https://westmore.com/", match: /\bWestmore\b/ },
  { name: "DiscreetBroker", url: "https://www.discreetbroker.com/", match: /\bDiscreetBroker\b/ },
  { name: "Snagged", url: "https://www.snagged.com/", match: /\bSnagged\b/ },
  { name: "Lumis", url: "https://lumis.com/", match: /\bLumis\b/ },
  { name: "Name Ninja", url: "https://nameninja.com/", match: /\bName Ninja\b/ },
  { name: "DomainAgents", url: "https://www.domainagents.com/", match: /\bDomainAgents\b/ },
];

/** schema.org Organization objects for every entity named in the text. */
export function mentionsIn(text: string) {
  return ENTITIES.filter((e) => e.match.test(text)).map((e) => ({
    "@type": "Organization",
    name: e.name,
    url: e.url,
    ...(e.sameAs ? { sameAs: e.sameAs } : {}),
  }));
}
