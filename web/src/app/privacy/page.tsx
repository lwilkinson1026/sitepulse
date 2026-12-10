import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";

export const metadata: Metadata = {
  title: "SitePulse — Privacy",
  description:
    "How SitePulse collects and uses lead information from our forms and Meta lead ads, and how we use Meta Pixel, Conversions API, and PostHog.",
};

export default function PrivacyPage() {
  return (
    <>
      <Header />

      <section
        id="top"
        className="relative pt-[68px] overflow-hidden border-b"
        style={{ borderColor: "var(--line)" }}
      >
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div
          className="nebula"
          style={{ width: 640, height: 640, right: "-160px", top: "8%", opacity: 0.25 }}
        />
        <div className="relative max-w-[720px] mx-auto px-6 sm:px-8 pt-12 pb-24">
          <div className="mt-4 flex items-center gap-3 mono text-[11px] tracking-[.18em] text-zinc-500 uppercase">
            <span className="pulse-dot" />
            <span>Last updated December 10, 2026</span>
          </div>

          <h1
            className="display mt-8 leading-[.95]"
            style={{ fontSize: "clamp(40px, 7vw, 72px)" }}
          >
            Privacy
            <br />
            <span style={{ color: "var(--hi)" }} className="text-glow">
              policy
            </span>
          </h1>

          <p className="mt-8 text-[16px] leading-[1.65] text-zinc-400">
            SitePulse (Sitepulse Power, Inc.) runs sitepulse.space. This page
            explains what we collect when you ask about availability or a
            subscription — including through our website forms and Meta lead ads.
          </p>

          <section className="mt-14">
            <h2 className="display text-[22px] tracking-[-.02em]">
              Information we collect
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-zinc-400">
              When you fill out a SitePulse form, or submit a Meta lead ad, we
              collect:
            </p>
            <ul className="mt-4 space-y-2 text-[15px] leading-[1.65] text-zinc-300 list-disc pl-5">
              <li>Name</li>
              <li>Phone number</li>
              <li>Email address</li>
              <li>ZIP code</li>
              <li>
                Answers you give on those forms (for example what you need power
                and Wi-Fi for, or other details you type in)
              </li>
            </ul>
            <p className="mt-4 text-[15px] leading-[1.65] text-zinc-400">
              You can leave phone or email blank as long as we have one way to
              reach you.
            </p>
          </section>

          <section className="mt-12">
            <h2 className="display text-[22px] tracking-[-.02em]">
              How we use it
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-zinc-400">
              We use this information to contact you about availability and a
              SitePulse subscription (power + Wi-Fi). A person on our team
              follows up. We do not sell your personal information.
            </p>
          </section>

          <section className="mt-12">
            <h2 className="display text-[22px] tracking-[-.02em]">
              Ads and analytics cookies
            </h2>
            <ul className="mt-4 space-y-4 text-[15px] leading-[1.65] text-zinc-400">
              <li>
                <span className="text-zinc-200">Meta Pixel and Conversions API.</span>{" "}
                We use Meta (Facebook) to measure ads and match form submits to
                the ads people clicked. That may set cookies such as{" "}
                <span className="mono text-[13px] text-zinc-300">_fbp</span> and{" "}
                <span className="mono text-[13px] text-zinc-300">_fbc</span>, and
                it may send hashed contact details and click IDs to Meta.
              </li>
              <li>
                <span className="text-zinc-200">PostHog.</span> We use PostHog
                analytics cookies to understand how people use the site so we
                can improve it.
              </li>
            </ul>
          </section>

          <section className="mt-12">
            <h2 className="display text-[22px] tracking-[-.02em]">Sharing</h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-zinc-400">
              We share information with the services we need to operate the site
              and reach you — email delivery, hosting, and advertising (including
              Meta). We do not sell personal information.
            </p>
          </section>

          <section className="mt-12">
            <h2 className="display text-[22px] tracking-[-.02em]">Contact</h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-zinc-400">
              Questions about this policy or your information:{" "}
              <a
                href="mailto:hello@sitepulse.space"
                className="text-[var(--hi)] hover:underline"
              >
                hello@sitepulse.space
              </a>
              . You can also use our{" "}
              <Link href="/contact" className="text-[var(--hi)] hover:underline">
                contact form
              </Link>
              .
            </p>
          </section>
        </div>
      </section>

      <Footer />
    </>
  );
}
