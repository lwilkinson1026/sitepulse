import Image from "next/image";
import { Eyebrow } from "./Eyebrow";

/**
 * The customer dashboard. Only features that are live on every unit get a
 * card; anything that waits on a unit's onboard software update goes in
 * ROLLING_OUT so the page never promises it as available today.
 */
const FEATURES = [
  {
    tag: "AUTO RECHARGE",
    title: "One switch, on or off.",
    copy: "On, the unit starts its own engine whenever the battery gets low, day or night, and stops when it's charged. Off, the engine only runs when you start it.",
    src: "/assets/app/auto-recharge.png",
    alt: "Auto recharge switch in the Sitepulse dashboard, set to on",
    width: 780,
    height: 216,
  },
  {
    tag: "FUEL TANK",
    title: "Know when it runs dry.",
    copy: "Log each refill and the dashboard estimates how much fuel is left and roughly what day the tank will be empty, based on that unit's own engine hours.",
    src: "/assets/app/fuel-tank.png",
    alt: "Fuel tank view showing 18.7 gallons left and an estimated empty date",
    width: 780,
    height: 696,
  },
  {
    tag: "FUEL COST",
    title: "See what a load costs.",
    copy: "Under the live power reading is a ballpark fuel cost for the current draw, per hour and per day. Switch something off and watch the number drop.",
    src: "/assets/app/fuel-cost.png",
    alt: "Live output power of 145 watts with an estimated fuel cost per hour and per day",
    width: 740,
    height: 340,
  },
] as const;

const ROLLING_OUT = [
  "Tap the engine to start and charge",
  "Cold starts that retry up to five times",
  "Starlink speed test and signal health",
  "Low-battery protection that keeps the unit reachable",
] as const;

export function AppShowcase() {
  return (
    <section
      id="app"
      className="relative py-20 sm:py-32 border-b"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <Eyebrow num="06" label="THE DASHBOARD" />
            <h2
              className="display-x mt-6 leading-[.95] tracking-[-.045em]"
              style={{ fontSize: "clamp(44px, 7vw, 96px)" }}
            >
              Check the dashboard,
              <br />
              not the unit.
            </h2>
            <p className="mt-8 max-w-[600px] text-[17px] leading-[1.65] text-zinc-400">
              Every Sitepulse comes with a live dashboard built around a picture of
              your unit. See the engine, the outlets and Starlink at a glance, and tap
              the outlets to switch AC power from wherever you are.
            </p>
            <p className="mt-6 mono text-[11px] tracking-[.16em] uppercase text-zinc-500">
              Runs in any web browser · nothing to install
            </p>
          </div>

          <figure className="lg:col-span-5 m-0">
            <div
              className="border bg-black mx-auto max-w-[420px]"
              style={{ borderColor: "var(--line-strong)" }}
            >
              <Image
                src="/assets/app/unit-controls.png"
                alt="Sitepulse dashboard showing the unit with live Engine, AC and Starlink labels"
                width={860}
                height={1124}
                sizes="(max-width: 1024px) 90vw, 420px"
                className="block w-full h-auto"
              />
            </div>
            <figcaption className="mt-3 text-center mono text-[10px] tracking-[.16em] uppercase text-zinc-600">
              The real dashboard · sample data
            </figcaption>
          </figure>
        </div>

        <div
          className="mt-16 sm:mt-20 grid grid-cols-1 lg:grid-cols-3 gap-px"
          style={{ background: "var(--line-strong)" }}
        >
          {FEATURES.map((f) => (
            <div key={f.tag} className="bg-black p-7 sm:p-10">
              {/* Same-height stage so the three captions line up under it. */}
              <div className="h-[200px] sm:h-[250px] flex items-center justify-center">
                <Image
                  src={f.src}
                  alt={f.alt}
                  width={f.width}
                  height={f.height}
                  sizes="(max-width: 1024px) 90vw, 400px"
                  className="block w-auto h-auto max-w-full max-h-full"
                />
              </div>
              <div className="mt-8 mono text-[11px] tracking-[.2em] text-[var(--hi)]">
                {f.tag}
              </div>
              <h3 className="display mt-4 text-[28px] tracking-[-.03em] leading-[1.1]">
                {f.title}
              </h3>
              <p className="mt-4 text-[15px] leading-[1.6] text-zinc-400">{f.copy}</p>
            </div>
          ))}
        </div>

        <div
          className="mt-px border border-t-0 px-7 sm:px-10 py-6 flex flex-col lg:flex-row lg:items-center gap-x-8 gap-y-3"
          style={{ borderColor: "var(--line-strong)" }}
        >
          <div className="mono text-[11px] tracking-[.18em] uppercase text-[var(--hi)] flex-none">
            Rolling out to units now
          </div>
          <ul className="list-none p-0 m-0 flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-1.5 text-[14px] text-zinc-400">
            {ROLLING_OUT.map((item) => (
              <li key={item}>+ {item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
