import type { Metadata } from "next";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { LeadCapture } from "../components/LeadCapture";
import { LEAD_LOCATION, LEAD_OFFER } from "@/lib/lead";
import { newsletterOffer } from "@/lib/newsletter";
import {
  DELIVERY_FEE_USD,
  ONLINE_WINDOW_LABEL,
  RENT_MONTHLY_USD,
  SERVICE_AREA_CODES,
  SERVICE_AREA_LABEL,
} from "@/lib/rental";
import { RentFlow } from "./RentFlow";

export const metadata: Metadata = {
  title: `SitePulse — Power + Wi-Fi anywhere. $${RENT_MONTHLY_USD}/mo.`,
  description: `Portable power and Starlink Wi-Fi, anywhere. $${RENT_MONTHLY_USD}/mo + $${DELIVERY_FEE_USD} one-time setup. Order online and your unit is running in ${ONLINE_WINDOW_LABEL}. ${SERVICE_AREA_LABEL}.`,
};

export default function PlanPage() {
  return (
    <>
      <Header />
      <main className="relative pt-[68px] overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        <div
          className="nebula"
          style={{ width: 640, height: 640, right: "-180px", top: "4%", opacity: 0.22 }}
        />

        {/* Order steps come first: most visitors never scroll, so the availability
            form sits below as the fallback for people who aren't ready. */}
        <div
          id="order"
          className="relative max-w-[1440px] mx-auto px-4 sm:px-8 pt-5 sm:pt-12 pb-24 scroll-mt-[68px]"
        >
          <div className="flex items-center gap-2 mono text-[10px] sm:text-[11px] tracking-[.18em] text-zinc-500 uppercase">
            <span className="pulse-dot" />
            <span>
              {LEAD_LOCATION} · {SERVICE_AREA_CODES}
            </span>
          </div>

          <h1
            className="display-x mt-3 sm:mt-5 leading-[1.08] max-w-[1000px]"
            style={{ fontSize: "clamp(28px, 4.5vw, 56px)", letterSpacing: "-0.025em" }}
          >
            Get started.
            <br />
            <span style={{ color: "var(--hi)" }} className="text-glow">
              Online in {ONLINE_WINDOW_LABEL}.
            </span>
          </h1>

          <p className="mt-3 sm:mt-5 max-w-[640px] text-[14px] sm:text-[16px] leading-[1.5] sm:leading-[1.65] text-zinc-400">
            {LEAD_OFFER} Three quick steps: tell us where it goes, add your details,
            and pay the first month.
          </p>

          <div className="mt-6 sm:mt-9">
            <RentFlow offer={newsletterOffer()} />
          </div>

          <div
            className="mt-16 sm:mt-24 pt-12 sm:pt-16 border-t"
            style={{ borderColor: "var(--line)" }}
          >
            <div className="max-w-[520px] mx-auto">
              <div className="text-center">
                <h2
                  className="display-x leading-[1.05]"
                  style={{ fontSize: "clamp(26px, 3.6vw, 40px)" }}
                >
                  Not ready to order?
                </h2>
                <p className="mt-3 text-[15px] leading-[1.6] text-zinc-400">
                  Leave your ZIP and we&apos;ll let you know if we deliver to you.
                </p>
              </div>
              <div className="mt-8">
                <LeadCapture source="plan" />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
