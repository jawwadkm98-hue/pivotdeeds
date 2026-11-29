import { NextResponse } from "next/server";
import { ADDRESS_QUERY_MAX, ADDRESS_QUERY_MIN } from "@/lib/address-suggest";
import { suggestAddresses } from "@/lib/arv-comps";
import { isAuthed } from "@/lib/auth";
import { consumeRate } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function blocked(request: Request): boolean {
  return request.headers.get("sec-fetch-site") === "cross-site";
}

function clientIp(request: Request): string {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function GET(request: Request) {
  if (blocked(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!(await isAuthed())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const trimmed = query.trim().slice(0, ADDRESS_QUERY_MAX);
  if (trimmed.length < ADDRESS_QUERY_MIN) return NextResponse.json({ suggestions: [], source: null });
  if (!(await consumeRate(clientIp(request), "address-suggest", 30, 60_000))) {
    return NextResponse.json({ error: "Too many address lookups. Wait a minute and try again." }, { status: 429 });
  }
  try {
    const result = await suggestAddresses(trimmed);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Address lookup is temporarily unavailable." }, { status: 502 });
  }
}
