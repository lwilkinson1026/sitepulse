import Image from "next/image";
import { Reveal } from "./Reveal";

const PLACES = [
  {
    title: "RVs and camping",
    copy: "Lights, fridge and Wi-Fi without a generator droning all night.",
    src: "/assets/hero-lifestyle2.png",
    alt: "A Sitepulse unit in the bed of a truck in the mountains at dusk",
  },
  {
    title: "Cabins and land",
    copy: "Power and internet on property the grid never reached.",
    src: "/assets/unit-field-portrait.jpg",
    alt: "A Sitepulse unit on a wooden deck overlooking open country",
  },
  {
    title: "Work sites",
    copy: "Run tools and stay connected from the first day on site.",
    src: "/assets/intro-day.jpg",
    alt: "A Sitepulse unit on a work table at an open site",
  },
] as const;

export function MadeFor() {
  return (
    <section
      id="for"
      className="py-24 sm:py-36 border-t"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 text-center">
        <Reveal>
          <h2
            className="display-x leading-[1.02]"
            style={{ fontSize: "clamp(34px, 5.4vw, 68px)" }}
          >
            Made for off the grid.
          </h2>
        </Reveal>

        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
          {PLACES.map((p, i) => (
            <Reveal key={p.title} delay={i * 120}>
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 380px"
                  className="object-cover"
                />
              </div>
              <h3 className="display mt-6 text-[22px] sm:text-[24px]">{p.title}</h3>
              <p className="mt-2 mx-auto max-w-[300px] text-[15px] leading-[1.6] text-zinc-400">
                {p.copy}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
