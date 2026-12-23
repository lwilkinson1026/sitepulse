"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackCtaClicked } from "@/lib/track-client";

type Props = ComponentProps<typeof Link> & {
  ctaLabel: string;
  ctaLocation: string;
};

function hrefToString(href: ComponentProps<typeof Link>["href"]): string {
  if (typeof href === "string") return href;
  if (typeof href === "object" && href && "pathname" in href) {
    const path = href.pathname ?? "";
    const hash = href.hash ?? "";
    return `${path}${hash}`;
  }
  return String(href);
}

/**
 * Drop-in Next.js Link that fires `cta_clicked` without changing markup or styles.
 */
export function CtaLink({
  ctaLabel,
  ctaLocation,
  href,
  onClick,
  ...rest
}: Props) {
  return (
    <Link
      href={href}
      {...rest}
      onClick={(event) => {
        trackCtaClicked({
          cta_label: ctaLabel,
          cta_location: ctaLocation,
          href: hrefToString(href),
        });
        onClick?.(event);
      }}
    />
  );
}
