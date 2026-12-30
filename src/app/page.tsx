import Link from "next/link";
import type { Metadata } from "next";
import { brand } from "@brand";
import { Container } from "@/components/Container";
import { CrownMark } from "@/components/CrownMark";
import { JsonLd } from "@/components/JsonLd";
import { faq } from "@/content/faq";
import { PROPERTY_TYPES } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: `${brand.name} | Cash for houses and property` },
  description: `Get a no-obligation cash offer from ${brand.name} on a house, condo, townhome, multifamily, land, commercial property, or mobile home anywhere in the U.S.`,
  alternates: { canonical: "/" },
};

const facts = [
  ["All 50 states", "Houses, land, and buildings, including Washington, D.C."],
  ["As-is property", "No repairs required to ask for an offer on a building or lot."],
  ["Any condition", "Vacant, tenant-occupied, inherited, or in need of work."],
  ["No obligation", "Decline any offer. Asking does not lock you in."],
];

const steps = [
  ["Tell us about the property", "Send the address, property type, and condition. Photos are optional."],
  ["Review a cash offer", "We look at what you sent and reply with a number you can accept or turn down."],
  ["Close if you want to", "A property sale closes with a title company on a date you can plan around."],
];

const propertyLabels: Record<string, string> = {
  House: "Houses",
  Condo: "Condos",
  Townhome: "Townhomes",
  Multifamily: "Multifamily",
  "Land / lot": "Land",
  Commercial: "Commercial",
  "Mobile home": "Mobile homes",
};

export default function HomePage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.slice(0, 6).map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <section className="hero-glow">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
          <CrownMark draw className="mb-5 h-16 w-16 text-[#D4A93C]" />
          <p className="kicker">Nationwide wholesaler</p>
          <h1 className="mt-4 font-serif text-[clamp(2.6rem,6vw,4.6rem)] font-medium leading-[0.98] tracking-[-0.04em] text-ink">
            Cash for the property
            <span className="mt-1 block italic text-brass">you are ready to sell.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-moss">
            {brand.name} buys houses, condos, townhomes, multifamily, land, commercial property, and mobile homes. {brand.serviceArea}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sell" className="btn btn-primary">
              Get a cash offer
            </Link>
            <Link href="/buyers" className="btn btn-secondary">
              Join our buyers list
            </Link>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-moss">
            No obligation to accept an offer. We are investors, not agents, and we do not represent sellers.
          </p>
        </div>
        <aside className="relative" aria-label="What we buy">
          <div className="absolute -left-4 top-8 hidden h-[86%] w-full rounded-[2rem] bg-pine/10 lg:block" aria-hidden="true" />
          <div className="lift relative rounded-[2rem] border border-sand bg-paper p-6 shadow-[0_24px_60px_-36px_rgba(212,169,60,0.25)] sm:p-8">
            <p className="kicker">Real estate</p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.03em]">What we buy</h2>
            <ul className="mt-6 space-y-3 text-sm">
              {PROPERTY_TYPES.filter((type) => type !== "Other").map((type) => (
                <li key={type}>
                  <Link href="/we-buy" className="lift flex items-center justify-between rounded-2xl border border-sand px-4 py-3 font-semibold">
                    {propertyLabels[type] ?? type}
                    <span aria-hidden="true" className="text-brass">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-moss">If the property is not on this list, send the address anyway.</p>
          </div>
        </aside>
        </div>
      </section>

      <section className="bg-pine-deep text-ivory" aria-label="What to expect">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-5 py-10 sm:px-8 md:grid-cols-4">
          {facts.map(([title, text]) => (
            <div key={title}>
              <h2 className="font-serif text-2xl font-medium tracking-[-0.03em] text-brass-bright">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20" aria-label="Available deals">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-brass/50 bg-paper p-6 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="kicker">Deals</p>
            <h2 className="mt-3 max-w-xl font-serif text-3xl font-medium tracking-[-0.03em] sm:text-4xl">Off-market deals available now.</h2>
            <p className="mt-3 max-w-xl text-moss">Rent-ready rentals and flip opportunities, with price, key facts, and photos. Tell us you&apos;re interested.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto">
            <Link href="/deals" className="btn btn-primary">
              See available deals
            </Link>
            <Link href="/buyers" className="btn btn-secondary">
              Join the buyers list
            </Link>
          </div>
        </div>
      </section>

      <section className="reveal mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="kicker">How it works</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-xl font-serif text-4xl font-medium tracking-[-0.03em]">Three steps. Then you decide.</h2>
          <Link href="/how-it-works" className="text-sm font-semibold underline decoration-brass underline-offset-4">
            Read the full process
          </Link>
        </div>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li key={title} className="lift rounded-3xl border border-sand bg-paper p-6">
              <p className="font-serif text-3xl text-brass">0{index + 1}</p>
              <h3 className="mt-4 font-serif text-2xl font-medium tracking-[-0.03em]">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-moss">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="reveal bg-paper py-16 sm:py-24">
        <Container>
          <p className="kicker">Real estate</p>
          <h2 className="mt-3 max-w-2xl font-serif text-4xl font-medium tracking-[-0.03em]">Houses, land, and buildings, in any condition.</h2>
          <ul className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            {["Houses", "Condos and townhomes", "Multifamily", "Land", "Commercial", "Mobile homes"].map((item) => (
              <li key={item}>
                <Link href="/we-buy" className="inline-block rounded-full border border-sand bg-cream px-4 py-2 hover:border-pine">
                  {item}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sell/real-estate" className="btn btn-primary">
              Sell real estate
            </Link>
            <Link href="/situations" className="btn btn-secondary">
              Situations we help with
            </Link>
          </div>
        </Container>
      </section>

      <section className="reveal bg-paper py-16 sm:py-20">
        <Container className="max-w-3xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">Questions</p>
              <h2 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em]">Before you send anything.</h2>
            </div>
            <Link href="/faq" className="text-sm font-semibold underline decoration-brass underline-offset-4">
              All questions
            </Link>
          </div>
          <div className="mt-8 divide-y divide-sand border-y border-sand">
            {faq.slice(0, 6).map((item) => (
              <details key={item.question} className="group py-4">
                <summary className="menu-summary flex cursor-pointer items-center justify-between gap-4 font-semibold">
                  {item.question}
                  <span aria-hidden="true" className="text-xl text-brass group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-moss">{item.answer}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
