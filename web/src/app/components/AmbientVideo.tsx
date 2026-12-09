"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  poster?: string;
  label: string;
  className?: string;
  /** The file has an audio track: show a toggle so visitors can opt in to sound. */
  sound?: boolean;
};

/**
 * Decorative hero loop that stays out of the critical path.
 *
 * These 21:9 loops are multi-megabyte files. As a plain `<video autoPlay
 * preload="auto">` Chrome — desktop and Android — pulls the whole file down as
 * part of the initial navigation, so the tab spinner keeps turning (and the
 * video hogs the connection) until the last byte lands. Safari defers that
 * fetch, which is why the stall only ever showed up off-Apple.
 *
 * Here the poster paints on first render and `src` is attached only once the
 * page has finished loading *and* the element is on screen.
 */
export function AmbientVideo({ src, poster, label, className, sound }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let observer: IntersectionObserver | undefined;

    const arm = () => {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          setActive(true);
        },
        { rootMargin: "200px" },
      );
      observer.observe(el);
    };

    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("load", arm);
    };
  }, []);

  // muted + playsInline keeps this inside every browser's autoplay policy.
  useEffect(() => {
    if (active) ref.current?.play().catch(() => {});
  }, [active]);

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    setMuted(next);
    // The click is a user gesture, so unmuted playback is allowed from here.
    if (!active) setActive(true);
    else el.play().catch(() => {});
  };

  return (
    <>
      <video
        ref={ref}
        src={active ? src : undefined}
        poster={poster}
        muted={muted}
        loop
        playsInline
        preload="none"
        aria-label={label}
        className={className}
      />
      {sound && (
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={!muted}
          aria-label={muted ? "Turn video sound on" : "Turn video sound off"}
          className="absolute z-10 bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-2 mono text-[10px] tracking-[.22em] uppercase border backdrop-blur-sm transition-colors hover:text-white"
          style={{
            borderColor: muted ? "var(--line-strong)" : "var(--hi)",
            color: muted ? "#d4d4d8" : "var(--hi)",
            background: "rgba(0,0,0,.55)",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            {muted ? (
              <path d="m16 9 6 6m0-6-6 6" />
            ) : (
              <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
            )}
          </svg>
          {muted ? "Sound off" : "Sound on"}
        </button>
      )}
    </>
  );
}
