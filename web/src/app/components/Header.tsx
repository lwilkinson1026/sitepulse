"use client";

import Link from "next/link";
import { useState } from "react";
import { CtaLink } from "./CtaLink";

const NAV_LINKS: ReadonlyArray<readonly [string, string]> = [
  ["How it works", "/#how"],
  ["The unit", "/#unit"],
  ["The app", "/#app"],
  ["Pricing", "/#plan"],
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="fixed top-0 inset-x-0 z-40 border-b"
      style={{
        borderColor: "var(--line)",
        backdropFilter: "blur(14px)",
        background: "rgba(0,0,0,.65)",
      }}
    >
      <div className="max-w-[1440px] mx-auto px-8 h-[68px] flex items-center justify-between">
        <Link href="/" className="flex items-center" onClick={() => setOpen(false)}>
          <span className="font-bold tracking-[.06em] text-[16px]">SITEPULSE</span>
        </Link>
        <nav className="hidden md:flex items-center gap-9">
          {NAV_LINKS.map(([label, href]) => (
            <Link
              key={label}
              href={href}
              className="ulink text-[13px] text-zinc-400 hover:text-white transition-colors uppercase tracking-[.08em] font-medium"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <CtaLink
            href="/contact"
            ctaLabel="Contact"
            ctaLocation="header"
            className="ulink hidden sm:inline text-[12px] uppercase tracking-[.1em] text-zinc-400 mono"
          >
            Contact
          </CtaLink>
          <CtaLink href="/plan#order" ctaLabel="Get started" ctaLocation="header" className="btn btn-cy">
            Get started <span className="opacity-70">→</span>
          </CtaLink>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="md:hidden flex flex-col items-center justify-center w-10 h-10 -mr-2 gap-[5px]"
          >
            <span
              className="block w-5 h-[2px] bg-white transition-transform duration-200"
              style={open ? { transform: "translateY(7px) rotate(45deg)" } : undefined}
            />
            <span
              className="block w-5 h-[2px] bg-white transition-opacity duration-200"
              style={open ? { opacity: 0 } : undefined}
            />
            <span
              className="block w-5 h-[2px] bg-white transition-transform duration-200"
              style={open ? { transform: "translateY(-7px) rotate(-45deg)" } : undefined}
            />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav
          className="md:hidden border-t"
          style={{ borderColor: "var(--line)", background: "rgba(0,0,0,.94)" }}
        >
          <div className="max-w-[1440px] mx-auto px-8 py-4 flex flex-col">
            {NAV_LINKS.map(([label, href]) => (
              <Link
                key={label}
                href={href}
                onClick={() => setOpen(false)}
                className="py-3 text-[14px] text-zinc-300 hover:text-white transition-colors uppercase tracking-[.08em] font-medium border-b last:border-b-0"
                style={{ borderColor: "var(--line)" }}
              >
                {label}
              </Link>
            ))}
            <CtaLink
              href="/contact"
              ctaLabel="Contact"
              ctaLocation="header_mobile"
              onClick={() => setOpen(false)}
              className="py-3 text-[14px] text-zinc-300 hover:text-white transition-colors uppercase tracking-[.08em] font-medium mono"
            >
              Contact
            </CtaLink>
          </div>
        </nav>
      )}
    </header>
  );
}
