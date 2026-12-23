import Image from "next/image";
import { Reveal } from "./Reveal";

/** The only numbers on the page: what a buyer asks before anything else. */
const FACTS = [
  ["2,000 W", "Runs a fridge, lights and tools"],
  ["120 V", "Regular outlets, like at home"],
  ["90 lb", "Two people can lift it"],
  ["All weather", "Sealed against rain and snow"],
] as const;

export function TheUnit() {
  return (
    <section
      id="unit"
      className="py-24 sm:py-36 border-t"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 text-center">
        <Reveal>
          <h2
            className="display-x leading-[1.02]"
            style={{ fontSize: "clamp(34px, 5.4vw, 68px)" }}
          >
            Small box. Real power.
          </h2>
        </Reveal>

        <Reveal className="mt-10 sm:mt-14 relative aspect-[3/2] max-w-[960px] mx-auto">
          <Image
            src="/assets/unit-studio-angle.jpg"
            alt="The Sitepulse power station, showing its outlets and cooling fan"
            fill
            sizes="(max-width: 960px) 100vw, 960px"
            className="object-cover"
          />
        </Reveal>

        <div className="mt-10 sm:mt-14 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {FACTS.map(([n, l], i) => (
            <Reveal key={n} delay={i * 90}>
              <div className="display text-[28px] sm:text-[34px] leading-none">{n}</div>
              <div className="mt-3 mx-auto max-w-[180px] text-[14px] leading-[1.5] text-zinc-400">
                {l}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
