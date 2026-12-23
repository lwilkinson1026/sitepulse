import { Reveal } from "./Reveal";

export function FounderLetter() {
  return (
    <section
      id="letter"
      className="py-24 sm:py-36 border-t"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[640px] mx-auto px-6 sm:px-8">
        <Reveal>
          <div className="text-center text-[13px] text-zinc-500">A note from the founder</div>
          <h2
            className="display-x mt-5 leading-[1.05] text-center"
            style={{ fontSize: "clamp(28px, 4.2vw, 52px)" }}
          >
            An engine shouldn&apos;t run a second longer than it has to.
          </h2>
        </Reveal>

        <Reveal className="mt-12 space-y-6 text-[18px] leading-[1.75] text-zinc-300">
          <p>
            Hi, I&apos;m Landon. I was working on developing a new kind of engine,
            trying to make modest efficiency gains, when it dawned on me that the best
            way to make an engine efficient is to make sure it doesn&apos;t run a
            second longer than it has to. That&apos;s really the basis for Sitepulse.
          </p>
          <p>
            I&apos;ve lived off-grid, and it&apos;s not easy. A normal generator is
            loud and requires a lot of babysitting. Solar is awesome, but it&apos;s
            difficult to move and install if your system isn&apos;t built around it
            from the beginning.
          </p>
          <p>
            So we put a battery and a small generator in one box and let it manage
            itself. The engine runs only when it&apos;s needed. It uses 5 to 10 times
            less fuel than a normal generator, and the internet stays on the whole
            time.
          </p>
          <p>It feels like living on the grid. That&apos;s the point.</p>
          <p className="pt-2 text-white">
            Landon
            <span className="block text-[15px] text-zinc-500">Founder, Sitepulse</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
