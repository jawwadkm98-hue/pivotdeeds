import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@brand";
import { PROPERTY_TYPES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "What we buy",
  description: `${brand.name} buys houses, condos, townhomes, multifamily, land, commercial property, and mobile homes nationwide.`,
  alternates: { canonical: "/we-buy" },
};

const propertyCopy: Record<string, string> = {
  House: "Single-family homes, lived in or empty.",
  Condo: "Units with associations, assessments, or a slow resale.",
  Townhome: "Attached homes you would rather not list.",
  Multifamily: "Small and larger rental buildings.",
  "Land / lot": "Infill lots, acreage, and land you will not build on.",
  Commercial: "Small commercial and mixed-use property.",
  "Mobile home": "Manufactured homes, with or without the land.",
  Other: "If it is not on the list, send the address anyway.",
};

export default function WeBuyPage() {
  return (
    <article className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="kicker">We buy</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Houses, land, and buildings.</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-moss">{brand.serviceArea}. Send the address when you are ready to ask for an offer.</p>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROPERTY_TYPES.map((type) => (
          <li key={type} className="lift rounded-3xl border border-sand bg-paper p-5">
            <h2 className="font-serif text-2xl font-medium">{type}</h2>
            <p className="mt-2 text-sm leading-relaxed text-moss">{propertyCopy[type]}</p>
          </li>
        ))}
      </ul>
      <Link href="/sell/real-estate" className="btn btn-primary mt-8">
        Sell real estate
      </Link>
    </article>
  );
}
