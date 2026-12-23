import { RENT_MONTHLY_USD } from "@/lib/rental";
import { AmbientVideo } from "./AmbientVideo";
import { CtaLink } from "./CtaLink";

export function Hero() {
  return (
    <section
      id="top"
      className="relative h-[100svh] min-h-[560px] max-h-[1040px] overflow-hidden bg-black"
    >
      <AmbientVideo
        src="/assets/hero-field.mp4"
        poster="/assets/hero-field-poster.jpg"
        label="A Sitepulse power station running outdoors"
        className="hero-media absolute inset-0 w-full h-full object-cover"
      />
      {/* Keeps the words readable over any frame of the video. */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,.1) 35%, rgba(0,0,0,.8) 100%)",
        }}
      />

      <div className="relative h-full max-w-[900px] mx-auto px-6 flex flex-col items-center justify-end text-center pb-[10vh]">
        <h1
          className="display-x leading-[.98] hero-rise"
          style={{ fontSize: "clamp(38px, 8vw, 104px)" }}
        >
          {/* Non-breaking hyphen: "Wi-Fi" must never split across lines. */}
          Power and Wi‑Fi.
          <br />
          Anywhere.
        </h1>
        <p
          style={{ ["--rise-delay" as string]: "150ms" }}
          className="hero-rise mt-6 max-w-[520px] text-[17px] sm:text-[19px] leading-[1.5] text-zinc-200">
          A quiet power station with Starlink built in. ${RENT_MONTHLY_USD} a month,
          delivered and set up.
        </p>
        <CtaLink
          href="/plan#order"
          ctaLabel="Get started"
          ctaLocation="hero"
          className="btn btn-cy mt-9 hero-rise"
          style={{ ["--rise-delay" as string]: "300ms" }}
        >
          Get started <span>→</span>
        </CtaLink>
      </div>
    </section>
  );
}
