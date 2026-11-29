import Link from "next/link";
import { ConfirmForm } from "@/components/admin/ConfirmForm";
import { OptOutNumberForm } from "@/components/admin/OptOutNumberForm";
import { optOutTextRow } from "@/lib/admin-actions";
import { formatTimestamp, pageValue, queryValue } from "@/lib/format";
import { searchTextList, textListCounts } from "@/lib/leads";
import { displayE164 } from "@/lib/sms-consent";

export const dynamic = "force-dynamic";

export default async function TextListPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = queryValue(params.q);
  const view = queryValue(params.view) === "opted_out" ? "opted_out" : "active";
  const page = pageValue(params.page);
  const optedOutNotice = queryValue(params.optedout) === "1";
  const [result, counts] = await Promise.all([searchTextList(query, page, view), textListCounts()]);

  const href = (next: { page?: number; view?: string }) => {
    const sp = new URLSearchParams();
    if (query) sp.set("q", query);
    const v = next.view ?? view;
    if (v !== "active") sp.set("view", v);
    if ((next.page ?? 1) > 1) sp.set("page", String(next.page));
    const text = sp.toString();
    return text ? `/admin/text-list?${text}` : "/admin/text-list";
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="kicker">Cash buyers</p>
          <h1 className="mt-2 font-serif text-4xl font-medium">Text list</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-moss">
            Buyers who checked the separate text-alert consent box. No texts are sent from here. Every batch needs your approval before it is sent, and opted-out numbers are never exported.
          </p>
        </div>
        <a className="btn btn-primary" href="/admin/export?type=texts">
          Export CSV ({counts.active})
        </a>
      </div>

      {optedOutNotice ? (
        <p role="status" className="mt-4 rounded-2xl border border-sand bg-cream px-4 py-3 text-sm">
          Number marked opted out.
        </p>
      ) : null}

      <div className="mt-6 flex gap-2 text-sm">
        <Link href={href({ view: "active" })} aria-current={view === "active" ? "page" : undefined} className={`rounded-2xl px-3 py-2 font-semibold ${view === "active" ? "bg-brass text-navy" : "border border-sand"}`}>
          Opted in ({counts.active})
        </Link>
        <Link href={href({ view: "opted_out" })} aria-current={view === "opted_out" ? "page" : undefined} className={`rounded-2xl px-3 py-2 font-semibold ${view === "opted_out" ? "bg-brass text-navy" : "border border-sand"}`}>
          Opted out ({counts.optedOut})
        </Link>
      </div>

      <form action="/admin/text-list" className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        {view !== "active" ? <input type="hidden" name="view" value={view} /> : null}
        <input className="control mt-0" name="q" defaultValue={query} placeholder="Search name, email, number, market, buy box" aria-label="Search" />
        <button className="btn btn-secondary" type="submit">
          Search
        </button>
      </form>

      <p className="mt-4 text-sm text-moss">{result.total === 0 ? "No numbers yet" : `${result.total} number${result.total === 1 ? "" : "s"}`}</p>
      <div className="mt-4 overflow-x-auto rounded-3xl border border-sand">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-paper text-moss">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Mobile</th>
              <th className="px-4 py-3 font-semibold">Buy box</th>
              <th className="px-4 py-3 font-semibold">{view === "active" ? "Consented" : "Opted out"}</th>
              <th className="px-4 py-3 font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row) => (
              <tr key={row.id} className="border-t border-sand align-top">
                <td className="px-4 py-3">
                  <Link className="font-semibold underline decoration-brass/70 underline-offset-4" href={`/admin/buyers/${row.id}`}>
                    {row.name}
                  </Link>
                  <div className="text-moss">{row.email}</div>
                  {row.company ? <div className="text-moss">{row.company}</div> : null}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {displayE164(row.sms_phone)}
                  <div className="text-xs text-moss">{row.sms_phone}</div>
                </td>
                <td className="max-w-md px-4 py-3">
                  <div>{row.markets}</div>
                  <div className="text-moss">{[row.property_types, row.price_range].filter(Boolean).join(" · ")}</div>
                  <div className="mt-1 line-clamp-3 text-moss">{row.buy_box}</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {view === "active" ? (row.sms_consent_at ? formatTimestamp(row.sms_consent_at) : "—") : row.sms_opt_out_at ? formatTimestamp(row.sms_opt_out_at) : "—"}
                  <div className="text-xs text-moss">{row.sms_consent_version}</div>
                </td>
                <td className="px-4 py-3">
                  {view === "active" ? (
                    <ConfirmForm action={optOutTextRow} message={`Mark ${displayE164(row.sms_phone)} as opted out of texts?`} label="Opt out">
                      <input type="hidden" name="id" value={row.id} />
                    </ConfirmForm>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.pages > 1 ? (
        <div className="mt-4 flex items-center gap-3 text-sm">
          {result.page > 1 ? <Link className="underline" href={href({ page: result.page - 1 })}>Previous</Link> : null}
          <span>
            Page {result.page} of {result.pages}
          </span>
          {result.page < result.pages ? <Link className="underline" href={href({ page: result.page + 1 })}>Next</Link> : null}
        </div>
      ) : null}

      <div className="mt-8">
        <OptOutNumberForm />
      </div>
    </div>
  );
}
