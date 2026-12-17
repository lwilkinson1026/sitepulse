/**
 * Above-the-fold availability lead. Validation is isomorphic so the API route
 * and unit tests share one parser. Prices stay locked to rental.ts via tests.
 */

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
  "twclid",
] as const;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LEAD_OFFER = "Power + Wi-Fi anywhere. $299/mo.";
export const LEAD_DESCRIPTION =
  "Hybrid autonomous generator: battery + generator that only runs when needed, ~10x less fuel. Starlink Wi-Fi.";
export const LEAD_LOCATION = "Coeur d'Alene, ID";
export const LEAD_SERVICE_AREA = "ID · OR · WA · MT";

export type ServiceState = "ID" | "OR" | "WA" | "MT";

export type LeadInput = {
  name: string;
  phone: string;
  email: string;
  zip: string;
  website: string;
  eventId: string;
  source: string;
  utm: Record<string, string>;
};

export type LeadValidation =
  | { ok: true; value: LeadInput }
  | { ok: false; error: string };

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** Same bar as normalizePhone: 10+ digits, optional leading 00. */
function hasReachablePhone(phone: string): boolean {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  return digits.length >= 10;
}

/** US ZIP: 5 digits, or ZIP+4. Returns the 5-digit ZIP. */
export function normalizeZip(raw: string): string | undefined {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 5 || digits.length === 9) return digits.slice(0, 5);
  return undefined;
}

/**
 * Coarse ZIP → state for the four-state service area. Prefix ranges, not a
 * full USPS table — good enough to tell the visitor if we already cover them.
 * The team still confirms every site.
 */
export function serviceStateForZip(zip5: string): ServiceState | null {
  const n = Number(zip5);
  if (!Number.isFinite(n)) return null;
  if (n >= 83201 && n <= 83877) return "ID";
  if (n >= 97001 && n <= 97920) return "OR";
  if (n >= 98001 && n <= 99403) return "WA";
  if (n >= 59001 && n <= 59937) return "MT";
  return null;
}

export function isInServiceAreaZip(zip5: string): boolean {
  return serviceStateForZip(zip5) !== null;
}

/** Brevo LEAD_SOURCE for the availability form. ZIP is not a Brevo attribute. */
export function availabilityLeadSource(source: string): string {
  if (source === "plan") return "Website /plan availability";
  if (source === "landing") return "Website landing availability";
  return `Website ${source} availability`;
}

function utmFromRecord(rec: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = str(rec[key], 200);
    if (value) out[key] = value;
  }
  return out;
}

export function parseLeadInput(body: unknown): LeadValidation {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid JSON body" };
  }
  const rec = body as Record<string, unknown>;
  const name = str(rec.name, 200);
  const phone = str(rec.phone, 40);
  const email = str(rec.email, 320).toLowerCase();
  const zipRaw = str(rec.zip, 20);
  const website = str(rec.website, 200);
  const eventId = str(rec.event_id, 200);
  const source = str(rec.source, 40) || "landing";
  const utm = utmFromRecord(rec);

  if (!name) {
    return { ok: false, error: "Name is required" };
  }

  const zip = normalizeZip(zipRaw);
  if (!zip) {
    return { ok: false, error: "Enter a 5-digit ZIP" };
  }

  const phoneOk = hasReachablePhone(phone);
  const emailOk = EMAIL_RE.test(email);

  if (phone && !phoneOk) {
    return { ok: false, error: "Enter a valid phone number, or leave it blank" };
  }
  if (email && !emailOk) {
    return { ok: false, error: "Enter a valid email, or leave it blank" };
  }
  if (!phoneOk && !emailOk) {
    return {
      ok: false,
      error: "Add a phone number or email so we can reach you",
    };
  }

  return {
    ok: true,
    value: {
      name,
      phone: phoneOk ? phone : "",
      email: emailOk ? email : "",
      zip,
      website,
      eventId,
      source,
      utm,
    },
  };
}
