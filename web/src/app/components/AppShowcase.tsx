import Image from "next/image";
import { Reveal } from "./Reveal";

/**
 * The customer dashboard. Only features that are live on every unit appear
 * here; anything that waits on a unit's onboard software update stays off the
 * page so it is never promised as available today.
 */
const FEATURES = [
  {
    title: "Recharges itself.",
    copy: "One switch. Leave it on and the unit tops up its own battery.",
    src: "/assets/app/auto-recharge.png",
    alt: "Auto recharge switch in the Sitepulse dashboard, set to on",
    width: 780,
    height: 216,
  },
  {
    title: "Know your fuel.",
    copy: "See about how much is left and roughly when you'll need more.",
    src: "/assets/app/fuel-tank.png",
    alt: "Fuel tank view showing 18.7 gallons left and an estimated empty date",
    width: 780,
    height: 696,
  },
  {
    title: "See what it costs.",
    copy: "A ballpark fuel cost for whatever you have plugged in.",
    src: "/assets/app/fuel-cost.png",
    alt: "Live output power of 145 watts with an estimated fuel cost per hour and per day",
    width: 740,
    height: 340,
  },
] as const;

export function AppShowcase() {
  return (
    <section
      id="app"
      className="py-24 sm:py-36 border-t"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 text-center">
        <Reveal>
          <h2
            className="display-x leading-[1.02]"
            style={{ fontSize: "clamp(34px, 5.4vw, 68px)" }}
          >
            Check on it from anywhere.
          </h2>
        </Reveal>
        <p className="mt-6 mx-auto max-w-[520px] text-[17px] leading-[1.6] text-zinc-400">
          See your unit live and switch the power on or off, right from your
          phone&apos;s browser. Nothing to install.
        </p>

        <Reveal className="mt-12 sm:mt-16 mx-auto max-w-[400px]">
          <Image
            src="/assets/app/unit-controls.png"
            alt="Sitepulse dashboard showing the unit with live Engine, AC and Starlink labels"
            width={860}
            height={1124}
            sizes="(max-width: 640px) 90vw, 400px"
            className="block w-full h-auto"
          />
        </Reveal>

        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 120}>
              {/* Same-height stage so the three captions line up under it. */}
              <div className="h-[180px] sm:h-[240px] flex items-center justify-center">
                <Image
                  src={f.src}
                  alt={f.alt}
                  width={f.width}
                  height={f.height}
                  sizes="(max-width: 768px) 90vw, 360px"
                  className="block w-auto h-auto max-w-full max-h-full"
                />
              </div>
              <h3 className="display mt-6 text-[22px] sm:text-[24px]">{f.title}</h3>
              <p className="mt-2 mx-auto max-w-[300px] text-[15px] leading-[1.6] text-zinc-400">
                {f.copy}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
