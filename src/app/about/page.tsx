import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@brand";
import { Disclosure } from "@/components/Disclosure";

export const metadata: Metadata = {
  title: "About",
  description: `${brand.name} is a nationwide cash buyer of real estate. We are not a broker, and we do not claim a professional license on this site.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="kicker">About</p>
      <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] sm:text-5xl">A cash buyer of real estate.</h1>
      <p className="mt-6 text-lg leading-relaxed text-moss">
        {brand.name} buys houses, condos, townhomes, multifamily, land, commercial property, and mobile homes directly from owners. The offer is optional.
      </p>
      <p className="mt-4 leading-relaxed text-moss">{brand.serviceArea}. If we cannot make an offer, we will say so.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <section className="rounded-3xl bg-paper p-6">
          <h2 className="font-serif text-2xl font-medium">What we are</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-moss">
            <li>A cash buyer of real estate.</li>
            <li>A buyer that closes through a title or escrow company.</li>
            <li>A source of off-market property for other cash buyers.</li>
          </ul>
        </section>
        <section className="rounded-3xl bg-paper p-6">
          <h2 className="font-serif text-2xl font-medium">What we are not</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-moss">
            <li>A licensed real estate broker or agent.</li>
            <li>Your representative in a sale.</li>
            <li>A lender, foreclosure consultant, or credit-repair service.</li>
          </ul>
        </section>
      </div>
      <h2 className="mt-12 font-serif text-3xl font-medium tracking-[-0.03em]">How a property purchase can be structured</h2>
      <p className="mt-4 leading-relaxed text-moss">
        We may buy a property ourselves, assign our purchase contract, or resell after we take title. Maryland Real Property § 10-715 is one example of a state that requires a written assignment disclosure for certain owner-occupied residential property. The website notice is not that disclosure.
      </p>
      <div className="mt-10">
        <Disclosure />
      </div>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/sell" className="btn btn-primary">Get a cash offer</Link>
        <Link href="/how-it-works" className="btn btn-secondary">How it works</Link>
      </div>
    </article>
  );
}
