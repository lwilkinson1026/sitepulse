import Link from "next/link";
import { newsletterOffer, offerHeadline } from "@/lib/newsletter";
import { NewsletterSignup } from "./NewsletterSignup";

type FooterLink = readonly [string, string];
type Column = readonly [string, ReadonlyArray<FooterLink>];

const COLUMNS: ReadonlyArray<Column> = [
  [
    "Product",
    [
      ["The Unit", "/#unit"],
      ["Specs", "/#specs"],
      ["Get a Unit", "/plan#order"],
      ["Compare", "/contact"],
      ["Reviews", "/#reports"],
    ],
  ],
  [
    "Use Cases",
    [
      ["Remote Monitoring", "/#cases"],
      ["Backcountry Research", "/#cases"],
      ["Disaster Response", "/#cases"],
      ["Oil & Gas", "/#cases"],
      ["Off-Grid Calculator", "/off-grid"],
    ],
  ],
  [
    "Support",
    [
      ["Field Guide (PDF)", "/field-guide"],
      ["Operator's Manual", "/contact"],
      ["Field Service", "/contact"],
      ["Firmware", "/contact"],
      ["Contact", "/contact"],
    ],
  ],
  [
    "Company",
    [
      ["Coeur d'Alene Plant", "/contact"],
      ["Careers", "/contact"],
      ["Press", "/contact"],
      ["Investors", "/contact"],
      ["Privacy", "/privacy"],
    ],
  ],
];

export function Footer() {
  const offer = newsletterOffer();

  return (
    <footer id="support" className="py-24">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-8">
        <div
          className="mb-16 pb-16 border-b"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="max-w-[720px]">
            <div className="mono text-[10px] tracking-[.18em] uppercase text-zinc-500">
              Keep up with SitePulse
            </div>
            <p className="mt-3 text-[15px] leading-[1.6] text-zinc-400">
              {offerHeadline(offer.amountUsd)}.
            </p>
            <div className="mt-6">
              <NewsletterSignup offer={offer} source="footer" variant="footer" />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-12">
          <div className="max-w-[400px]">
            <div className="flex items-center">
              <span className="display text-[22px] tracking-[.04em] font-bold">
                SITEPULSE
              </span>
            </div>
            <p className="mt-6 text-[14px] leading-[1.6] text-zinc-400">
              Designed and assembled in Coeur d&apos;Alene, Idaho. A 90-lb true
              hybrid built for months of unattended remote operation — silent on
              battery, engine only when it has to.
            </p>
            <div className="mt-8 mono text-[10px] tracking-[.18em] uppercase text-zinc-500">
              <span className="pulse-dot mr-2" /> V1 prototype · now shipping in
              ID · OR · WA · MT
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 flex-1 max-w-[800px]">
            {COLUMNS.map(([t, l]) => (
              <div key={t}>
                <div className="mono text-[10px] tracking-[.18em] text-zinc-500 uppercase">
                  {t}
                </div>
                <ul className="mt-5 space-y-3">
                  {l.map(([label, href]) => (
                    <li key={label}>
                      <Link
                        href={href}
                        className="text-[13px] text-zinc-300 hover:text-[var(--hi)] transition-colors"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div
          className="mt-20 pt-8 border-t flex flex-wrap items-center justify-between gap-4 mono text-[10px] tracking-[.18em] uppercase text-zinc-500"
          style={{ borderColor: "var(--line)" }}
        >
          <div>© 2026 Sitepulse Power, Inc. · Coeur d&apos;Alene, Idaho</div>
          <div>External fuel · Cellular failover · OTA · IP65</div>
          <div>Made in USA · Patents pending</div>
        </div>
      </div>
    </footer>
  );
}
