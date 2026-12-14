import type { Metadata } from "next";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { LeadCapture } from "../components/LeadCapture";
import {
  LEAD_DESCRIPTION,
  LEAD_LOCATION,
  LEAD_OFFER,
} from "@/lib/lead";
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
  description: `Portable power and Starlink Wi-Fi, anywhere. $${RENT_MONTHLY_USD}/mo + $${DELIVERY_FEE_USD} one-time setup. Drop a pin and your unit is online in ${ONLINE_WINDOW_LABEL}. ${SERVICE_AREA_LABEL}.`,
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

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 pt-3 sm:pt-8 pb-24">
          <div className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-start">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 mono text-[10px] sm:text-[11px] tracking-[.18em] text-zinc-500 uppercase">
                <span className="pulse-dot" />
                <span>
                  {LEAD_LOCATION} · {SERVICE_AREA_CODES}
                </span>
              </div>
              <h1
                className="display-x mt-3 leading-[1.08]"
                style={{ fontSize: "clamp(26px, 7.2vw, 48px)", letterSpacing: "-0.025em" }}
              >
                {LEAD_OFFER}
              </h1>
              <p className="mt-2 sm:mt-4 max-w-[640px] text-[13px] sm:text-[16px] leading-[1.4] sm:leading-[1.65] text-zinc-400">
                {LEAD_DESCRIPTION}
              </p>
            </div>
            <div className="lg:col-span-6 mt-3 lg:mt-0">
              <LeadCapture source="plan" />
            </div>
          </div>

          <div className="mt-14 sm:mt-16 pt-10 border-t" style={{ borderColor: "var(--line)" }}>
            <div className="flex items-center gap-3 mono text-[11px] tracking-[.18em] text-zinc-500 uppercase">
              <span className="pulse-dot" />
              <span>NOW SHIPPING · FIRST 5 V1 UNITS · {SERVICE_AREA_CODES}</span>
            </div>

            <h2
              className="display-x mt-5 leading-[1.08] max-w-[1000px]"
              style={{ fontSize: "clamp(28px, 4.5vw, 56px)", letterSpacing: "-0.025em" }}
            >
              Drop a pin.
              <br />
              <span style={{ color: "var(--hi)" }} className="text-glow">
                Online in {ONLINE_WINDOW_LABEL}.
              </span>
            </h2>

            <p className="mt-5 max-w-[640px] text-[16px] leading-[1.65] text-zinc-400">
              Tell us where the unit goes and pay the first month. We deliver it, set it up
              and bring Starlink online — power and internet on a site that has neither.
            </p>

            <div className="mt-9">
              <RentFlow offer={newsletterOffer()} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
