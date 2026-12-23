import { LeadCapture } from "./LeadCapture";
import { Reveal } from "./Reveal";

export function Availability() {
  return (
    <section
      className="py-24 sm:py-32 border-t"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[520px] mx-auto px-6 sm:px-8">
        <div className="text-center">
          <Reveal>
            <h2
              className="display-x leading-[1.02]"
              style={{ fontSize: "clamp(28px, 4vw, 44px)" }}
            >
              Not sure we deliver to you?
            </h2>
          </Reveal>
          <p className="mt-4 text-[16px] leading-[1.6] text-zinc-400">
            Leave your ZIP and we&apos;ll let you know.
          </p>
        </div>
        <div className="mt-10">
          <LeadCapture source="landing" />
        </div>
      </div>
    </section>
  );
}
