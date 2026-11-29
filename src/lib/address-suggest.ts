import { STATES } from "./constants";

export type AddressSuggestion = {
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  propertyId?: string;
  source: "dealmachine" | "photon";
};

const STATE_BY_NAME = new Map(STATES.map(([code, name]) => [name.toLowerCase(), code]));
const STATE_CODES = new Set<string>(STATES.map(([code]) => code));

export const ADDRESS_QUERY_MIN = 3;
export const ADDRESS_QUERY_MAX = 200;
export const ADDRESS_SUGGEST_LIMIT = 5;

export function stateCode(value: string | undefined): string {
  const raw = (value ?? "").trim();
  if (!raw) return "";
  const upper = raw.toUpperCase();
  if (STATE_CODES.has(upper)) return upper;
  return STATE_BY_NAME.get(raw.toLowerCase()) ?? "";
}

export function formatFullAddress(parts: { street?: string; city?: string; state?: string; zip?: string; label?: string }): string {
  const street = (parts.street ?? "").trim();
  const city = (parts.city ?? "").trim();
  const state = stateCode(parts.state);
  const zip = (parts.zip ?? "").trim();
  const line = [street, [city, state, zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return line || (parts.label ?? "").trim();
}

export function parsePhotonFeature(feature: unknown): AddressSuggestion | null {
  if (!feature || typeof feature !== "object") return null;
  const props = (feature as { properties?: Record<string, unknown> }).properties;
  if (!props || typeof props !== "object") return null;
  const country = String(props.countrycode ?? props.country ?? "").toUpperCase();
  if (country && country !== "US" && country !== "USA" && country !== "UNITED STATES") return null;
  const number = String(props.housenumber ?? "").trim();
  const streetName = String(props.street ?? props.name ?? "").trim();
  const street = [number, streetName].filter(Boolean).join(" ").trim() || streetName;
  const city = String(props.city ?? props.locality ?? props.district ?? "").trim();
  const state = stateCode(String(props.state ?? ""));
  const zip = String(props.postcode ?? "").trim();
  const label = formatFullAddress({ street, city, state, zip, label: String(props.name ?? "") });
  if (!label) return null;
  return { label, street, city, state, zip, source: "photon" };
}

export function parseDealMachineSuggestion(item: unknown): AddressSuggestion | null {
  if (!item || typeof item !== "object") return null;
  const record = item as Record<string, unknown>;
  const address = (record.address ?? {}) as Record<string, unknown>;
  const street = String(address.address ?? "").trim();
  const city = String(address.city ?? "").trim();
  const state = stateCode(String(address.state ?? ""));
  const zip = String(address.zip ?? "").trim();
  const label = String(record.label ?? address.full_address ?? "").trim() || formatFullAddress({ street, city, state, zip });
  const propertyId = String(record.property_id ?? "").trim();
  if (!label) return null;
  return {
    label,
    street: street || label.split(",")[0]?.trim() || label,
    city,
    state,
    zip,
    propertyId: propertyId || undefined,
    source: "dealmachine",
  };
}

export function parsePhotonCollection(body: unknown): AddressSuggestion[] {
  const features = body && typeof body === "object" ? (body as { features?: unknown[] }).features : null;
  if (!Array.isArray(features)) return [];
  const seen = new Set<string>();
  const out: AddressSuggestion[] = [];
  for (const feature of features) {
    const suggestion = parsePhotonFeature(feature);
    if (!suggestion || seen.has(suggestion.label)) continue;
    seen.add(suggestion.label);
    out.push(suggestion);
    if (out.length >= ADDRESS_SUGGEST_LIMIT) break;
  }
  return out;
}

export function parseDealMachineCollection(body: unknown): AddressSuggestion[] {
  const rows = body && typeof body === "object" ? (body as { data?: unknown[] }).data : null;
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  const out: AddressSuggestion[] = [];
  for (const row of rows) {
    const suggestion = parseDealMachineSuggestion(row);
    if (!suggestion || seen.has(suggestion.label)) continue;
    seen.add(suggestion.label);
    out.push(suggestion);
    if (out.length >= ADDRESS_SUGGEST_LIMIT) break;
  }
  return out;
}
