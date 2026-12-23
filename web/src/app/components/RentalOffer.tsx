import Link from "next/link";
import {
  DELIVERY_FEE_USD,
  DUE_TODAY_USD,
  ONLINE_WINDOW_LABEL,
  RENT_MONTHLY_USD,
  SERVICE_AREA_LABEL,
} from "@/lib/rental";
import { Reveal } from "./Reveal";

const INCLUDED = [
  "Power station with Starlink Wi-Fi",
  "Delivered and set up where you want it",
  `Online within ${ONLINE_WINDOW_LABEL}`,
] as const;

export function RentalOffer() {
  return (
    <section
      id="plan"
      className="py-24 sm:py-36 border-t"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[720px] mx-auto px-6 sm:px-8 text-center">
        <Reveal>
          <h2
            className="display-x leading-[.95]"
            style={{ fontSize: "clamp(56px, 10vw, 120px)" }}
          >
            ${RENT_MONTHLY_USD}
            <span className="text-zinc-500 text-[.32em] tracking-normal font-semibold">
              {" "}
              / month
            </span>
          </h2>
        </Reveal>

        <ul className="list-none p-0 m-0 mt-10 space-y-3 text-[17px] text-zinc-300">
          {INCLUDED.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <Link href="/plan#order" className="btn btn-cy mt-10">
          Get started <span>→</span>
        </Link>

        <p className="mt-8 text-[14px] leading-[1.7] text-zinc-500">
          Plus a one-time ${DELIVERY_FEE_USD} setup, so ${DUE_TODAY_USD} today.
          <br />
          {SERVICE_AREA_LABEL}.
        </p>
        <p className="mt-4 text-[14px] text-zinc-500">
          Rather not haul fuel?{" "}
          <Link href="/contact" className="text-zinc-300 underline hover:text-white">
            We can keep it filled
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
