import { NextResponse } from "next/server";
import { findArvComps } from "@/lib/arv-comps";
import { isAuthed } from "@/lib/auth";
import { LOGIN_LIMIT, LOGIN_WINDOW_MS, consumeRate } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function blocked(request: Request): boolean {
  return request.headers.get("sec-fetch-site") === "cross-site";
}

function clientIp(request: Request): string {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function POST(request: Request) {
  if (blocked(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!(await isAuthed())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await consumeRate(clientIp(request), "arv-comps", LOGIN_LIMIT, LOGIN_WINDOW_MS))) {
    return NextResponse.json({ error: "Too many comps lookups. Wait 15 minutes and try again." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { address?: unknown; propertyId?: unknown } | null;
  const address = String(body?.address ?? "").trim();
  const propertyId = String(body?.propertyId ?? "").trim() || undefined;
  const result = await findArvComps({ address, propertyId });
  if (!result.ok) {
    const status = result.code === "invalid" ? 400 : result.code === "not_configured" ? 503 : result.code === "upstream" ? 502 : 200;
    return NextResponse.json({ error: result.error, code: result.code }, { status });
  }
  return NextResponse.json(result.data);
}
