import Image from "next/image";
import { Reveal } from "./Reveal";

const POINTS = [
  {
    title: "Quiet.",
    copy: "It runs on battery most of the time. The generator only starts to recharge, then shuts itself off.",
  },
  {
    title: "Online.",
    copy: "Starlink Wi-Fi is built in, so you have fast internet where there's no cell signal.",
  },
  {
    title: "Easy.",
    copy: "It looks after itself. Keep fuel in the tank and check on it from anywhere.",
  },
] as const;

export function Essentials() {
  return (
    <section
      id="how"
      className="py-24 sm:py-36 border-t"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 text-center">
        <Reveal>
          <h2
            className="display-x leading-[1.02] max-w-[820px] mx-auto"
            style={{ fontSize: "clamp(34px, 5.4vw, 68px)" }}
          >
            One quiet box.
            <br />
            <span className="text-zinc-500">Power and internet, wherever you park it.</span>
          </h2>
        </Reveal>

        <Reveal className="mt-14 sm:mt-20 relative aspect-[3/2] sm:aspect-[16/9] overflow-hidden">
          <Image
            src="/assets/unit-field-system.jpg"
            alt="A Sitepulse unit set up outdoors beside its fuel tank and a solar panel"
            fill
            sizes="(max-width: 1200px) 100vw, 1136px"
            className="object-cover"
          />
        </Reveal>

        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {POINTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 120}>
              <h3 className="display text-[28px] sm:text-[32px]">{p.title}</h3>
              <p className="mt-3 mx-auto max-w-[300px] text-[16px] leading-[1.6] text-zinc-400">
                {p.copy}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
