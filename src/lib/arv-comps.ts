import type { ArvComp, ArvSubject } from "./arv";
import { readRuntimeEnv } from "./db";

const DM_BASE = "https://api.v2.dealmachine.com";
const SEARCH_RADIUS_MILES = 2;
const PREFER_WITHIN_MILES = 1;
const MAX_COMPS = 8;
const MIN_PREFERRED = 3;
const SQFT_MIN_RATIO = 0.7;
const SQFT_MAX_RATIO = 1.3;

export type ArvCompSearch = {
  subject: ArvSubject;
  comps: ArvComp[];
  vendorEstimate: number | null;
  searchedRadiusMiles: number;
  source: "dealmachine";
  notice?: string;
};

export type ArvCompResult =
  | { ok: true; data: ArvCompSearch }
  | { ok: false; error: string; code: "not_configured" | "not_found" | "no_comps" | "invalid" | "upstream" };

type DmComp = {
  type?: string;
  address?: string;
  display_line_1?: string;
  display_line_2?: string;
  bedrooms?: number;
  bathrooms?: number;
  sqft?: number;
  sale_price?: number;
  sale_date?: string;
  distance?: number;
  match_score?: { overall?: number };
};

function positive(value: unknown): number | null {
  if (value == null || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

export async function dealmachineApiKey(): Promise<string> {
  return (await readRuntimeEnv("DEALMACHINE_API_KEY")).trim();
}

export function saleDateOnly(value: string | undefined): string {
  const raw = (value ?? "").trim();
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

export function mapDealMachineComp(raw: unknown): (ArvComp & { distanceMiles: number | null; matchScore: number | null }) | null {
  const record = asRecord(raw);
  if (String(record.type ?? "sale").toLowerCase() !== "sale") return null;
  const salePrice = positive(record.sale_price);
  const sqft = positive(record.sqft);
  if (salePrice == null || sqft == null) return null;
  const street = String(record.display_line_1 ?? record.address ?? "").trim();
  const line2 = String(record.display_line_2 ?? "").trim();
  const address = [street, line2].filter(Boolean).join(", ");
  if (!address) return null;
  return {
    address,
    salePrice,
    sqft,
    beds: positive(record.bedrooms),
    baths: positive(record.bathrooms),
    saleDate: saleDateOnly(String(record.sale_date ?? "")),
    adjustment: null,
    distanceMiles: positive(record.distance),
    matchScore: positive(asRecord(record.match_score).overall) ?? 0,
  };
}

export function selectSoldComps(rawComps: unknown[], subjectSqft: number | null): ArvComp[] {
  const mapped = rawComps.map(mapDealMachineComp).filter((comp): comp is NonNullable<typeof comp> => comp != null);
  const scored = mapped.map((comp) => {
    const distance = comp.distanceMiles ?? 99;
    let sizeScore = 1;
    if (subjectSqft && comp.sqft) {
      const ratio = comp.sqft / subjectSqft;
      sizeScore = ratio >= SQFT_MIN_RATIO && ratio <= SQFT_MAX_RATIO ? 0 : Math.abs(1 - ratio);
    }
    return { comp, distance, sizeScore, match: comp.matchScore ?? 0 };
  });
  scored.sort((a, b) => a.distance - b.distance || a.sizeScore - b.sizeScore || b.match - a.match);
  const nearby = scored.filter((item) => item.distance <= PREFER_WITHIN_MILES);
  const chosen = (nearby.length >= MIN_PREFERRED ? nearby : scored).slice(0, MAX_COMPS);
  return chosen.map(({ comp }) => ({
    address: comp.address,
    salePrice: comp.salePrice,
    sqft: comp.sqft,
    beds: comp.beds,
    baths: comp.baths,
    saleDate: comp.saleDate,
    adjustment: null,
  }));
}

function subjectFromDealMachine(subject: Record<string, unknown>, fallbackAddress: string): ArvSubject {
  const street = String(subject.display_line_1 ?? subject.address ?? "").trim();
  const cityLine = String(subject.display_line_2 ?? "").trim();
  return {
    address: [street, cityLine].filter(Boolean).join(", ") || fallbackAddress,
    sqft: positive(subject.sqft ?? subject.living_area_sqft),
    beds: positive(subject.bedrooms ?? subject.num_bedrooms),
    baths: positive(subject.bathrooms ?? subject.num_bathrooms),
  };
}

async function dmRequest(path: string, init: { method: string; body?: unknown; query?: Record<string, string> }): Promise<{ status: number; body: unknown }> {
  const key = await dealmachineApiKey();
  const url = new URL(DM_BASE + path);
  for (const [name, value] of Object.entries(init.query ?? {})) url.searchParams.set(name, value);
  const response = await fetch(url, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "CrownWholesalers/1.0 (https://crownwholesalers.com; leads@crownwholesalers.com)",
    },
    body: init.body == null ? undefined : JSON.stringify(init.body),
  });
  const body = await response.json().catch(() => null);
  return { status: response.status, body };
}

export async function suggestAddresses(query: string): Promise<{ suggestions: AddressSuggestionSource[]; source: "dealmachine" | "photon" }> {
  const { parseDealMachineCollection, parsePhotonCollection, ADDRESS_SUGGEST_LIMIT } = await import("./address-suggest");
  const q = query.trim().slice(0, 200);
  const key = await dealmachineApiKey();
  if (key) {
    const result = await dmRequest("/v1/addresses/autocomplete", { method: "GET", query: { q, limit: String(ADDRESS_SUGGEST_LIMIT) } });
    if (result.status === 200) {
      const suggestions = parseDealMachineCollection(result.body);
      if (suggestions.length) return { suggestions, source: "dealmachine" };
    }
  }
  const params = new URLSearchParams({
    q,
    limit: String(ADDRESS_SUGGEST_LIMIT),
    lang: "en",
    layer: "house,street",
  });
  const response = await fetch(`https://photon.komoot.io/api/?${params}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "CrownWholesalers/1.0 (https://crownwholesalers.com; leads@crownwholesalers.com)",
    },
  });
  if (!response.ok) throw new Error("Address lookup is temporarily unavailable.");
  return { suggestions: parsePhotonCollection(await response.json().catch(() => null)), source: "photon" };
}

type AddressSuggestionSource = import("./address-suggest").AddressSuggestion;

async function resolvePropertyId(address: string, propertyId?: string): Promise<{ propertyId: string; enrich?: Record<string, unknown> } | { error: ArvCompResult }> {
  if (propertyId && /^prop_\w+$/i.test(propertyId)) return { propertyId };
  const result = await dmRequest("/v1/enrichment/address", {
    method: "POST",
    body: { data: [{ full_address: address }], contact_audience: "none" },
  });
  if (result.status >= 500) return { error: { ok: false, error: "Comparable sales could not be loaded. Try again in a moment.", code: "upstream" } };
  const rows = asRecord(result.body).data;
  const first = Array.isArray(rows) ? asRecord(rows[0]) : {};
  if (!first.matched) return { error: { ok: false, error: "No property was found for that address.", code: "not_found" } };
  const id = String(first.dm_property_id ?? first.property_id ?? "");
  if (!id) return { error: { ok: false, error: "No property was found for that address.", code: "not_found" } };
  return { propertyId: id, enrich: first };
}

export async function findArvComps(input: { address: string; propertyId?: string }): Promise<ArvCompResult> {
  const address = input.address.trim().slice(0, 180);
  if (address.length < 5) return { ok: false, error: "Enter a full street address first.", code: "invalid" };
  if (!(await dealmachineApiKey())) {
    return {
      ok: false,
      error: "Comparable sales are not configured on this Worker yet. You can still enter comps by hand. Address suggestions still work.",
      code: "not_configured",
    };
  }
  const resolved = await resolvePropertyId(address, input.propertyId);
  if ("error" in resolved) return resolved.error;
  const result = await dmRequest("/v1/comps", {
    method: "POST",
    body: {
      property_ids: [resolved.propertyId],
      location: { type: "radius", radius_miles: SEARCH_RADIUS_MILES },
      criteria: { timeframe: "12months", sort_by: "match", limit: 25, include_foreclosures: false },
    },
  });
  if (result.status >= 500) return { ok: false, error: "Comparable sales could not be loaded. Try again in a moment.", code: "upstream" };
  const row = Array.isArray(asRecord(result.body).data) ? asRecord((asRecord(result.body).data as unknown[])[0]) : {};
  const subjectRaw = { ...asRecord(resolved.enrich), ...asRecord(row.subject) };
  const subject = subjectFromDealMachine(subjectRaw, address);
  const comps = selectSoldComps(Array.isArray(row.comps) ? (row.comps as unknown[]) : [], subject.sqft);
  return {
    ok: true,
    data: {
      subject: {
        address: subject.address || address,
        sqft: subject.sqft,
        beds: subject.beds,
        baths: subject.baths,
      },
      comps,
      vendorEstimate: positive(subjectRaw.estimated_value),
      searchedRadiusMiles: SEARCH_RADIUS_MILES,
      source: "dealmachine",
      notice: comps.length === 0 ? "No comps found. You can enter comparable sales by hand." : undefined,
    },
  };
}
