import { Reveal } from "./Reveal";

/** The three ways people power life off the grid today, and what each costs them. */
const OPTIONS = [
  {
    title: "Run a generator",
    copy: "It works, as long as it never stops. Noise all day and fuel every few days.",
  },
  {
    title: "Go solar",
    copy: "Quiet, but it means panels, batteries and an install. Hard to pack up and move.",
  },
  {
    title: "Babysit a power station",
    copy: "Fine until the battery runs low and you're outside starting the generator again.",
  },
] as const;

export function TheChoice() {
  return (
    <section id="why" className="py-24 sm:py-36">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 text-center">
        <Reveal>
          <h2
            className="display-x leading-[1.02] max-w-[900px] mx-auto"
            style={{ fontSize: "clamp(34px, 5.4vw, 68px)" }}
          >
            Off-grid power has always
            <br className="hidden sm:block" /> meant picking a compromise.
          </h2>
        </Reveal>

        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {OPTIONS.map((o, i) => (
            <Reveal key={o.title} delay={i * 120}>
              <h3 className="display text-[22px] sm:text-[24px] text-zinc-500">{o.title}</h3>
              <p className="mt-3 mx-auto max-w-[300px] text-[16px] leading-[1.6] text-zinc-500">
                {o.copy}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-20 sm:mt-28">
          <h3
            className="display-x leading-[1.05] max-w-[820px] mx-auto"
            style={{ fontSize: "clamp(28px, 4.2vw, 52px)" }}
          >
            Sitepulse does the managing for you.
          </h3>
          <p className="mt-6 mx-auto max-w-[560px] text-[17px] leading-[1.65] text-zinc-400">
            A battery gives you quiet power. A small generator starts itself only when
            the battery needs it, then shuts off. You never touch it.
          </p>

          <div className="mt-12 mx-auto max-w-[560px] text-left">
            <div className="text-[13px] text-zinc-500">Fuel used</div>
            <div className="mt-4 flex items-center gap-4">
              <div className="w-[132px] flex-none text-[15px] text-zinc-400">
                Regular generator
              </div>
              <div className="fuel-bar flex-1">
                <span style={{ ["--to" as string]: 1, background: "rgba(255,255,255,.35)" }} />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <div className="w-[132px] flex-none text-[15px] font-semibold">Sitepulse</div>
              <div className="fuel-bar flex-1">
                <span style={{ ["--to" as string]: 0.15 }} />
              </div>
            </div>
            <div className="mt-5 text-center text-[15px] text-zinc-300">
              5 to 10 times less fuel.
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
