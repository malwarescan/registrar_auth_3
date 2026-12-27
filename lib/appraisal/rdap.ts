/**
 * Registration date for /appraisal from the extension's registry RDAP server (IANA bootstrap list, data/rdap-dns.json,
 * https servers only). Only the registry is asked; registrar RDAP links in the answer are never followed.
 */
import rdapJson from "@/data/rdap-dns.json";

const SERVERS = (rdapJson as { servers: Record<string, string> }).servers;

export type RegistryRecord =
  | { status: "registered"; created: string | null; registrar: string | null; server: string }
  | { status: "unregistered"; server: string }
  | { status: "unknown"; server: string | null };

export async function registryRecord(domain: string, tld: string): Promise<RegistryRecord> {
  const base = SERVERS[tld];
  if (!base) return { status: "unknown", server: null };
  const host = new URL(base).hostname;
  try {
    const res = await fetch(`${base}domain/${encodeURIComponent(domain)}`, {
      headers: { accept: "application/rdap+json, application/json" },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (res.status === 404) return { status: "unregistered", server: host };
    if (!res.ok) return { status: "unknown", server: host };
    const j = (await res.json()) as {
      events?: { eventAction: string; eventDate: string }[];
      entities?: { roles?: string[]; vcardArray?: [string, [string, unknown, string, string][]] }[];
    };
    const created = j.events?.find((e) => e.eventAction === "registration")?.eventDate ?? null;
    const reg = j.entities?.find((e) => e.roles?.includes("registrar"));
    const registrar = reg?.vcardArray?.[1]?.find((v) => v[0] === "fn")?.[3] ?? null;
    return { status: "registered", created, registrar, server: host };
  } catch {
    return { status: "unknown", server: host };
  }
}
