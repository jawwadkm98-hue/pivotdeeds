import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@brand";
import { CrownMark } from "@/components/CrownMark";
import { formatMoney } from "@/lib/format";
import { countPublished, highlightList, listingPlace, photoList, searchPublished, type Listing } from "@/lib/inventory";

export const metadata: Metadata = {
  title: "Deals",
  description: `Off-market deals ${brand.name} has available now.`,
  alternates: { canonical: "/deals" },
};

function facts(listing: Listing): string {
  return [
    listing.beds != null ? `${listing.beds} bed` : "",
    listing.baths != null ? `${listing.baths} bath` : "",
    listing.sqft != null ? `${listing.sqft.toLocaleString("en-US")} sq ft` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

export default async function DealsPage() {
  const [total, rows] = await Promise.all([
    countPublished(),
    searchPublished({ state: "", type: "", min: null, max: null }),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="kicker">Deals</p>
      <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Off-market deals available now.</h1>
      <p className="mt-4 max-w-2xl text-moss">
        An asking price is not a promise, and a deal can be an assignment of our contract rather than a sale from the owner. We show the neighborhood and ZIP only. The address goes to buyers who tell us they are interested.
      </p>

      {total === 0 ? (
        <div className="reveal mt-10 rounded-3xl border border-sand bg-paper px-6 py-16 text-center">
          <CrownMark className="mx-auto mb-4 h-16 w-16 text-brass" />
          <h2 className="font-serif text-3xl">New deals coming soon - join our buyers list</h2>
          <Link href="/buyers" className="btn btn-primary mt-6">
            Join the buyers list
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {rows.map((listing) => {
            const photo = photoList(listing.photo_names)[0];
            const place = listingPlace(listing);
            const highlights = highlightList(listing.highlights).slice(0, 3);
            return (
              <article key={listing.id} className="lift reveal flex flex-col overflow-hidden rounded-3xl border border-sand bg-paper">
                <Link href={`/deals/${listing.id}`} aria-label={`View ${listing.title}`} className="block">
                  {photo ? (
                    <img
                      src={`/inventory/photo?name=${encodeURIComponent(photo)}`}
                      alt={`${listing.title}, ${place}`}
                      className="aspect-[4/5] w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex aspect-[4/5] items-center justify-center bg-pine text-sm text-moss">No photo</div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">{listing.status}</p>
                  <h2 className="mt-2 font-serif text-2xl leading-tight sm:text-3xl">
                    <Link href={`/deals/${listing.id}`}>{listing.title}</Link>
                  </h2>
                  <p className="mt-1 text-moss">{place}</p>
                  <p className="mt-4 font-serif text-3xl text-brass">{formatMoney(listing.asking_price)}</p>
                  {facts(listing) ? <p className="mt-1 text-sm text-moss">{facts(listing)}</p> : null}
                  {highlights.length ? (
                    <ul className="mt-4 space-y-1.5 text-sm">
                      {highlights.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span aria-hidden="true" className="text-brass">
                            ✓
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Link href={`/deals/${listing.id}`} className="btn btn-primary">
                      View deal
                    </Link>
                    <Link href={`/deals/${listing.id}#interested`} className="btn btn-secondary">
                      I&apos;m interested
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {total > 0 ? (
        <div className="mt-12 rounded-3xl border border-sand bg-paper p-6 text-center sm:p-8">
          <h2 className="font-serif text-2xl sm:text-3xl">Want first look at new deals?</h2>
          <p className="mx-auto mt-2 max-w-xl text-moss">Join the buyers list and tell us your markets and price range. We send deals that match.</p>
          <Link href="/buyers" className="btn btn-primary mt-5">
            Join the buyers list
          </Link>
        </div>
      ) : null}
    </div>
  );
}
