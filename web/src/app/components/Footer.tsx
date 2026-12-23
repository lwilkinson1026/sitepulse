import Link from "next/link";
import { newsletterOffer, offerHeadline } from "@/lib/newsletter";
import { CtaLink } from "./CtaLink";
import { NewsletterSignup } from "./NewsletterSignup";

const LINKS: ReadonlyArray<readonly [string, string]> = [
  ["Get started", "/plan#order"],
  ["Off-grid calculator", "/off-grid"],
  ["Field guide", "/field-guide"],
  ["Field Unit", "/field-unit"],
  ["DJI Dock", "/dji-dock"],
  ["Contact", "/contact"],
  ["Privacy", "/privacy"],
];

export function Footer() {
  const offer = newsletterOffer();

  return (
    <footer
      id="support"
      className="py-20 sm:py-24 border-t"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="max-w-[640px] mx-auto">
          <p className="text-center text-[16px] leading-[1.6] text-zinc-300">
            {offerHeadline(offer.amountUsd)}.
          </p>
          <div className="mt-6">
            <NewsletterSignup offer={offer} source="footer" variant="footer" />
          </div>
        </div>

        <div
          className="mt-16 pt-12 border-t text-center"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="display text-[20px] tracking-[.04em]">SITEPULSE</div>
          <nav className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3">
            {LINKS.map(([label, href]) => {
              const conversion = href.startsWith("/plan") || href === "/contact";
              const className =
                "text-[14px] text-zinc-400 hover:text-white transition-colors";
              if (conversion) {
                return (
                  <CtaLink
                    key={label}
                    href={href}
                    ctaLabel={label}
                    ctaLocation="footer"
                    className={className}
                  >
                    {label}
                  </CtaLink>
                );
              }
              return (
                <Link key={label} href={href} className={className}>
                  {label}
                </Link>
              );
            })}
          </nav>
          <p className="mt-10 text-[13px] text-zinc-600">
            © 2026 Sitepulse Power, Inc. · Made in Coeur d&apos;Alene, Idaho
          </p>
        </div>
      </div>
    </footer>
  );
}
