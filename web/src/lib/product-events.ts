/** Custom PostHog events for conversion measurement. Properties are never PII. */

export const PRODUCT_EVENTS = {
  cta_clicked: "cta_clicked",
  form_started: "form_started",
} as const;

export type CtaClickedProps = {
  cta_label: string;
  cta_location: string;
  href?: string;
  pathname: string;
};

export type FormStartedProps = {
  form_name: string;
  first_field: string;
  pathname: string;
};

const HONEYPOT_FIELDS = new Set(["website"]);

/** Drop query strings so emails, phones, or tokens never ride along on href. */
export function safeHref(href: string | undefined): string | undefined {
  if (!href) return undefined;
  const trimmed = href.trim();
  if (!trimmed) return undefined;
  try {
    const url = new URL(trimmed, "https://sitepulse.space");
    const pathAndHash = `${url.pathname}${url.hash}`.split("?")[0];
    return pathAndHash || undefined;
  } catch {
    const cut = trimmed.split(/[?#]/)[0];
    return cut || undefined;
  }
}

export function ctaClickedProperties(input: {
  cta_label: string;
  cta_location: string;
  href?: string;
  pathname: string;
}): CtaClickedProps {
  const href = safeHref(input.href);
  return {
    cta_label: input.cta_label.trim(),
    cta_location: input.cta_location.trim(),
    pathname: input.pathname || "/",
    ...(href ? { href } : {}),
  };
}

export function formStartedProperties(input: {
  form_name: string;
  first_field: string;
  pathname: string;
}): FormStartedProps {
  return {
    form_name: input.form_name.trim(),
    first_field: input.first_field.trim(),
    pathname: input.pathname || "/",
  };
}

/**
 * Name of the field that started a form. Uses `name` / `aria-label` / `type`
 * only — never the typed value.
 */
export function fieldNameFromEventTarget(target: EventTarget | null): string | null {
  if (!(target instanceof HTMLElement)) return null;
  if (
    !(
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    )
  ) {
    return null;
  }
  if (target instanceof HTMLInputElement && target.type === "hidden") return null;
  const name = target.name?.trim();
  if (name && HONEYPOT_FIELDS.has(name)) return null;
  if (name) return name;
  const labeled = target.getAttribute("aria-label")?.trim();
  if (labeled) return labeled;
  if ("type" in target && typeof target.type === "string" && target.type) {
    return target.type;
  }
  return "field";
}
