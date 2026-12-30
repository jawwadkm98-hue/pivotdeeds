import Link from "next/link";
import { brand, socialProfiles } from "@brand";
import { companyLinks, sellLinks } from "@/content/nav";
import { getSiteContact, phoneTel } from "@/lib/settings";
import { Disclosure } from "./Disclosure";
import { Logo } from "./Logo";

const legal = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/faq", label: "FAQ" },
  { href: "/admin", label: "Admin" },
];

export async function Footer() {
  const contact = await getSiteContact();
  const social = socialProfiles();
  return (
    <footer className="bg-pine-deep text-ivory">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo surface="dark" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory">{brand.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-ivory">{brand.serviceArea}</p>
          <p className="mt-4 text-sm">
            <a className="underline decoration-brass-bright/70 underline-offset-4" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </p>
          <p className="mt-2 text-sm">
            {contact.phoneIsLive ? (
              <a className="underline decoration-brass-bright/70 underline-offset-4" href={phoneTel(contact.phone)}>
                {contact.phone}
              </a>
            ) : (
              <>
                <span>{contact.phone}</span>
                <span className="mt-1 block text-brass-bright">Phone line coming soon</span>
              </>
            )}
          </p>
          {social.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              {social.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="underline underline-offset-4" rel="noopener noreferrer" target="_blank">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div>
          <h2 className="font-serif text-xl text-brass-bright">Sell</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {sellLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/deals" className="hover:underline">
                Available deals
              </Link>
            </li>
            <li>
              <Link href="/buyers" className="hover:underline">
                Join the buyers list
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-xl text-brass-bright">Company</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {companyLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-xl text-brass-bright">Legal</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {legal.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
          <Disclosure className="text-ivory" />
          <p className="mt-8 text-xs text-ivory">
            © {new Date().getFullYear()} {brand.name}. {brand.domain}
          </p>
        </div>
      </div>
    </footer>
  );
}
