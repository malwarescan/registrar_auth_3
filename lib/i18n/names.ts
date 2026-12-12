import { ENTITIES } from "@/lib/entities";

/**
 * Proper nouns that are never translated (plan: registrar, registry, broker and marketplace names stay
 * as they are). They are masked as {n…} arguments so a translation re-inserts them verbatim, and they
 * are the allow-list for the "no English left on a localized page" gate.
 */
const BRANDS = [
  "NameMog",
  "NameSilo Marketplace",
  "NameSilo",
  "Saw.com",
  "Escrow.com",
  "SedoMLS",
  "Sedo",
  "Afternic",
  "Dan.com",
  "AtomPay",
  "Atom",
  "GoDaddy",
  "Namecheap",
  "Porkbun",
  "Spaceship",
  "Dynadot",
  "DropCatch",
  "SnapNames",
  "NameJet",
  "Flippa",
  "Squadhelp",
  "Brandpa",
  "Epik",
  "ICANN",
  "IANA",
  "WIPO",
  "UDRP",
  "RDAP",
  "WHOIS",
  "Whois",
  "Verisign",
  "Google",
  "Cloudflare",
  "PayPal",
  "Payoneer",
  "Wayback Machine",
  "Internet Archive",
  "USPTO",
  "EUIPO",
  "LinkedIn",
  "Escrow",
];

let cache: string[] | null = null;

export function properNouns(): string[] {
  if (cache) return cache;
  const set = new Set<string>(BRANDS);
  for (const entity of ENTITIES) set.add(entity.name);
  // "Escrow" alone is a common noun in English; only the brand forms are names.
  set.delete("Escrow");
  cache = [...set].filter((name) => name.length >= 3);
  return cache;
}
