import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@brand";
import { SellerForm } from "@/components/SellerForm";

export const metadata: Metadata = {
  title: "Get a cash offer",
  description: `Request a no-obligation cash offer from ${brand.name} on a house, condo, townhome, multifamily, land, commercial property, or mobile home.`,
  alternates: { canonical: "/sell" },
};

export default function SellPage() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-16">
      <div>
        <p className="kicker">Sell</p>
        <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Request a no-obligation cash offer.</h1>
        <p className="mt-4 leading-relaxed text-moss">
          Send the property details. {brand.serviceArea}. Houses, condos, townhomes, multifamily, land, commercial property, and mobile homes.
        </p>
        <ul className="mt-6 space-y-2 text-sm font-semibold">
          <li>
            <Link href="/we-buy" className="underline decoration-brass underline-offset-4">
              See what we buy
            </Link>
          </li>
          <li>
            <Link href="/situations" className="underline decoration-brass underline-offset-4">
              Situations we see often
            </Link>
          </li>
        </ul>
      </div>
      <SellerForm />
    </div>
  );
}
