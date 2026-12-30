import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@brand";

export const metadata: Metadata = {
  title: "How it works",
  description: `How a cash sale to ${brand.name} works for real estate. No obligation to accept an offer.`,
  alternates: { canonical: "/how-it-works" },
};

const steps = [
  {
    title: "Send the property facts",
    text: "We need the address, property type, and condition. Photos are optional. The form asks only for the property.",
  },
  {
    title: "We review and make an offer",
    text: "Property offers look at location, condition, and resale. You can say no.",
  },
  {
    title: "You choose whether to close",
    text: "A property sale closes with a title or escrow company on a date you can plan around.",
  },
];

export default function HowItWorksPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="kicker">How it works</p>
      <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] sm:text-5xl">A cash offer on the property. Then you decide.</h1>
      <p className="mt-6 text-lg leading-relaxed text-moss">
        {brand.name} makes a cash offer. You decide. Nothing on the form is a contract, and declining is free.
      </p>
      <ol className="relative mt-10 space-y-6 pl-12">
        <span className="timeline-line absolute bottom-2 left-[1.15rem] top-2 w-px bg-brass" aria-hidden="true" />
        {steps.map((step, index) => (
          <li key={step.title} className="timeline-step relative">
            <span className="absolute -left-12 top-6 flex h-9 w-9 items-center justify-center rounded-full border border-brass bg-cream font-serif text-sm text-brass">
              0{index + 1}
            </span>
            <div className="lift rounded-3xl border border-sand bg-paper p-6">
              <h2 className="font-serif text-2xl font-medium">{step.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-moss">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <h2 className="mt-12 font-serif text-3xl font-medium">Real estate can be assigned</h2>
      <p className="mt-4 leading-relaxed text-moss">
        We may buy a property ourselves, assign the purchase contract, or resell after we take title. Where a state requires a written disclosure, including Maryland Real Property § 10-715 for certain owner-occupied homes, that notice is given with the contract. The footer on this site does not replace it.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/sell" className="btn btn-primary">Get a cash offer</Link>
        <Link href="/we-buy" className="btn btn-secondary">See what we buy</Link>
      </div>
    </article>
  );
}
