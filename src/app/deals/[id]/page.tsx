import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@brand";
import { InterestForm } from "@/components/InterestForm";
import { ListingGallery } from "@/components/ListingGallery";
import { formatMoney } from "@/lib/format";
import { getPublishedListing, highlightList, listingPlace, photoList } from "@/lib/inventory";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const listing = await getPublishedListing(Number((await params).id));
  if (!listing) return { title: "Deal" };
  const place = listingPlace(listing);
  return {
    title: `${listing.title} in ${place}`,
    description: listing.description ?? `${listing.property_type} listed by ${brand.name}.`,
    alternates: { canonical: `/deals/${listing.id}` },
  };
}

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const listing = await getPublishedListing(Number((await params).id));
  if (!listing) notFound();
  const photos = photoList(listing.photo_names);
  const place = listingPlace(listing);
  const highlights = highlightList(listing.highlights);
  const facts = [
    listing.property_type,
    listing.beds != null ? `${listing.beds} bed` : "",
    listing.baths != null ? `${listing.baths} bath` : "",
    listing.sqft != null ? `${listing.sqft.toLocaleString("en-US")} sq ft` : "",
  ].filter(Boolean);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
      <div>
        <Link href="/deals" className="text-sm text-brass">
          All deals
        </Link>
        <p className="kicker mt-4 capitalize">{listing.status}</p>
        <h1 className="mt-2 font-serif text-4xl font-medium leading-tight sm:text-5xl">{listing.title}</h1>
        <p className="mt-3 text-lg text-moss">{place}</p>
        <div className="mt-6">
          <ListingGallery names={photos} alt={`${listing.title}, ${place}`} />
        </div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-sand bg-paper px-4 py-3">
            <dt className="text-xs uppercase tracking-[0.14em] text-moss">Asking price</dt>
            <dd className="mt-1 font-serif text-2xl text-brass">{formatMoney(listing.asking_price)}</dd>
          </div>
          {listing.estimated_repairs != null ? (
            <div className="rounded-2xl border border-sand bg-paper px-4 py-3">
              <dt className="text-xs uppercase tracking-[0.14em] text-moss">Est. to finish (seller estimate)</dt>
              <dd className="mt-1">{formatMoney(listing.estimated_repairs)}</dd>
            </div>
          ) : null}
          {listing.arv != null ? (
            <div className="rounded-2xl border border-sand bg-paper px-4 py-3">
              <dt className="text-xs uppercase tracking-[0.14em] text-moss">ARV (seller estimate)</dt>
              <dd className="mt-1">{formatMoney(listing.arv)}</dd>
            </div>
          ) : null}
          <div className="rounded-2xl border border-sand bg-paper px-4 py-3">
            <dt className="text-xs uppercase tracking-[0.14em] text-moss">Property</dt>
            <dd className="mt-1">{facts.join(" · ")}</dd>
          </div>
        </dl>
        {highlights.length ? (
          <div className="mt-6">
            <h2 className="font-serif text-2xl">Key facts</h2>
            <ul className="mt-3 space-y-2">
              {highlights.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="text-brass">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {listing.description ? <p className="mt-6 leading-relaxed">{listing.description}</p> : null}
        <p className="mt-6 text-sm leading-relaxed text-moss">
          {brand.name} is an investor, not a licensed broker or agent. We may assign our contract. Figures marked seller estimate are not appraisals or guarantees. Do your own inspection and due diligence. The address is shared with interested buyers.
        </p>
      </div>
      <div id="interested" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
        <InterestForm inventoryId={listing.id} />
      </div>
    </div>
  );
}
