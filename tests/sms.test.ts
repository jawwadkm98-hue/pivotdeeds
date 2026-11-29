import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { parseBuyer } from "../src/lib/validate.ts";
import { SMS_CONSENT_TEXT, SMS_CONSENT_VERSION, displayE164, toE164 } from "../src/lib/sms-consent.ts";

function buyerForm(extra: Record<string, string> = {}): FormData {
  const form = new FormData();
  form.append("categories", "real_estate");
  form.set("name", "Grace Hopper");
  form.set("phone", "(415) 555-0199");
  form.set("email", "grace@example.com");
  form.set("market_scope", "nationwide");
  form.append("property_types", "House");
  form.set("price_range", "Any price");
  form.set("buy_box", "Brick houses and infill lots.");
  form.set("proof_of_funds", "yes");
  form.set("tcpa", "yes");
  for (const [key, value] of Object.entries(extra)) form.set(key, value);
  return form;
}

test("E.164 normalization", () => {
  assert.equal(toE164("(202) 555-0199"), "+12025550199");
  assert.equal(toE164("+1 202.555.0199"), "+12025550199");
  assert.equal(toE164("12025550199"), "+12025550199");
  assert.equal(toE164("202555019"), null);
  assert.equal(toE164("1235550199"), null);
  assert.equal(toE164(""), null);
  assert.equal(displayE164("+12025550199"), "(202) 555-0199");
});

test("consent text carries the required disclosures", () => {
  for (const phrase of ["Crown Wholesalers", "Msg frequency varies", "Msg & data rates may apply", "Reply STOP to opt out", "HELP for help", "not a condition of purchase"]) {
    assert.ok(SMS_CONSENT_TEXT.includes(phrase), phrase);
  }
  assert.match(SMS_CONSENT_VERSION, /^sms-v\d+/);
});

test("email-only signup still works and does not opt in to texts", () => {
  const parsed = parseBuyer(buyerForm());
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.data.smsOptIn, false);
  assert.equal(parsed.data.smsPhone, null);
});

test("a mobile number alone is not consent", () => {
  const parsed = parseBuyer(buyerForm({ sms_phone: "2025550123" }));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.smsOptIn, false);
    assert.equal(parsed.data.smsPhone, null);
  }
});

test("opt-in uses the mobile field, or falls back to the main phone", () => {
  const withMobile = parseBuyer(buyerForm({ sms_opt_in: "yes", sms_phone: "202-555-0123" }));
  assert.equal(withMobile.ok, true);
  if (withMobile.ok) {
    assert.equal(withMobile.data.smsOptIn, true);
    assert.equal(withMobile.data.smsPhone, "+12025550123");
  }
  const fallback = parseBuyer(buyerForm({ sms_opt_in: "yes" }));
  assert.equal(fallback.ok, true);
  if (fallback.ok) assert.equal(fallback.data.smsPhone, "+14155550199");
});

test("opt-in with an invalid mobile number is rejected", () => {
  const parsed = parseBuyer(buyerForm({ sms_opt_in: "yes", sms_phone: "555-010" }));
  assert.equal(parsed.ok, false);
  if (!parsed.ok) assert.ok(parsed.fieldErrors.sms_phone);
});

test("SMS consent is stored with evidence, listed, exported, and opted out", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "crown-sms-"));
  process.env.DATABASE_PATH = path.join(dir, "test.sqlite");
  const { closeDb, getSql } = await import("../src/lib/db.ts");
  const { insertBuyer, getBuyer, searchTextList, textListCounts, textListCsv, optOutSignup, optOutPhone, buyersCsv } = await import("../src/lib/leads.ts");
  try {
    const migration = fs.readFileSync(new URL("../migrations/0005_sms_optin.sql", import.meta.url), "utf8").trim().split("\n");
    for (const line of migration) {
      assert.match(line, /^(CREATE|ALTER) /);
      assert.ok(line.endsWith(";"));
    }

    const meta = { ip: "203.0.113.7", userAgent: "node-test" };
    const emailOnly = parseBuyer(buyerForm());
    const optedIn = parseBuyer(buyerForm({ name: "Opt In", email: "in@example.com", sms_opt_in: "yes", sms_phone: "(202) 555-0123" }));
    const second = parseBuyer(buyerForm({ name: "Second", email: "two@example.com", sms_opt_in: "yes", sms_phone: "(301) 555-0177" }));
    assert.ok(emailOnly.ok && optedIn.ok && second.ok);
    if (!emailOnly.ok || !optedIn.ok || !second.ok) return;

    const emailId = await insertBuyer(emailOnly.data, meta);
    const inId = await insertBuyer(optedIn.data, meta);
    const secondId = await insertBuyer(second.data, meta);

    const plain = await getBuyer(emailId);
    assert.equal(plain?.sms_opt_in, 0);
    assert.equal(plain?.sms_phone, null);
    assert.equal(plain?.sms_consent_at, null);

    const row = await getBuyer(inId);
    assert.equal(row?.sms_opt_in, 1);
    assert.equal(row?.sms_phone, "+12025550123");
    assert.ok(row?.sms_consent_at && !Number.isNaN(Date.parse(row.sms_consent_at)));
    assert.equal(row?.sms_consent_ip, "203.0.113.7");
    assert.equal(row?.sms_consent_user_agent, "node-test");
    assert.equal(row?.sms_consent_text, SMS_CONSENT_TEXT);
    assert.equal(row?.sms_consent_version, SMS_CONSENT_VERSION);
    assert.equal(row?.sms_opt_out_at, null);

    let list = await searchTextList("", 1);
    assert.deepEqual(list.rows.map((r) => r.id).sort(), [inId, secondId].sort());
    assert.equal((await searchTextList("(301) 555-0177", 1)).total, 1);
    assert.equal((await searchTextList("+1 301 555 0177", 1)).total, 1);
    assert.equal((await searchTextList("Opt In", 1)).total, 1);
    assert.deepEqual(await textListCounts(), { active: 2, optedOut: 0 });

    let csv = await textListCsv();
    assert.match(csv, /\+12025550123/);
    assert.match(csv, /\+13015550177/);
    assert.match(csv, /,13015550177,/);
    assert.ok(!csv.includes("grace@example.com"));

    assert.equal(await optOutSignup(inId), true);
    assert.equal(await optOutSignup(emailId), false);
    assert.ok((await getBuyer(inId))?.sms_opt_out_at);
    list = await searchTextList("", 1);
    assert.deepEqual(list.rows.map((r) => r.id), [secondId]);
    assert.equal((await searchTextList("", 1, "opted_out")).total, 1);
    csv = await textListCsv();
    assert.ok(!csv.includes("+12025550123"));

    // A duplicate signup with the same number is opted out together, by number.
    const dup = parseBuyer(buyerForm({ name: "Dup", email: "dup@example.com", sms_opt_in: "yes", sms_phone: "301 555 0177" }));
    assert.ok(dup.ok);
    if (!dup.ok) return;
    await insertBuyer(dup.data, meta);
    assert.equal(await optOutPhone("+13015550177"), 2);
    assert.deepEqual(await textListCounts(), { active: 0, optedOut: 3 });
    assert.equal((await textListCsv()).trim().split("\n").length, 1);

    // The full buyer export carries the SMS columns too.
    assert.match((await buyersCsv()).split("\n")[0], /sms_opt_in,sms_phone,sms_consent_at,sms_consent_version,sms_opt_out_at/);

    // Re-running the runtime column patches on an existing DB is a no-op.
    closeDb();
    await getSql();
  } finally {
    closeDb();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
