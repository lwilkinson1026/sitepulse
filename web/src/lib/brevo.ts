/**
 * Upsert website form contacts into Brevo. List 4 ("SitePulse leads") fires
 * the live sales nurture, so contact and availability submissions go there.
 * Field-guide and newsletter signups go to list 7 ("SitePulse newsletter +
 * field guide").
 * Never call this with real test addresses on list 4 during development —
 * unit-test with a mocked fetch instead.
 *
 * Failures are swallowed: a down Brevo or a missing key must not fail the form
 * for the visitor. The API key is server-only and is never logged.
 */

export const BREVO_CONTACTS_URL = "https://api.brevo.com/v3/contacts";
/** Contact form — sales nurture automation. */
export const DEFAULT_BREVO_LEAD_LIST_ID = 4;
/** Newsletter + field-guide — not the sales nurture list. */
export const DEFAULT_BREVO_NEWSLETTER_LIST_ID = 7;

function parseListId(raw: string | undefined, fallback: number): number {
  const n = Number((raw ?? "").trim());
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

export function brevoLeadListId(): number {
  return parseListId(process.env.BREVO_LEAD_LIST_ID, DEFAULT_BREVO_LEAD_LIST_ID);
}

export function brevoNewsletterListId(): number {
  return parseListId(
    process.env.BREVO_NEWSLETTER_LIST_ID,
    DEFAULT_BREVO_NEWSLETTER_LIST_ID,
  );
}

const USE_CASE_MAX = 500;
const E164_MAX_DIGITS = 15;

export type BrevoLeadInput = {
  email: string;
  firstName?: string;
  lastName?: string;
  /** Full name; split into FIRSTNAME / LASTNAME when those aren't set. */
  name?: string;
  phone?: string;
  leadSource: string;
  useCase?: string;
  /** Brevo list to add the contact to. Required so callers cannot default to list 4. */
  listId: number;
};

export type BrevoContactBody = {
  email: string;
  updateEnabled: true;
  listIds: number[];
  attributes: Record<string, string>;
};

export type UpsertBrevoLeadDeps = {
  apiKey?: string;
  fetchImpl?: typeof fetch;
};

export function splitPersonName(name: string): {
  firstName: string;
  lastName: string;
} {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

/**
 * Brevo SMS must be E.164 (`+15095551234`). 10-digit numbers are treated as US.
 * Returns undefined when the number can't be normalized — omit SMS rather than
 * fail the whole upsert.
 */
export function toBrevoSms(phone: string): string | undefined {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length < 10) return undefined;
  if (digits.length === 10) digits = `1${digits}`;
  if (digits.length > E164_MAX_DIGITS) return undefined;
  return `+${digits}`;
}

export function joinUseCase(
  ...parts: Array<string | undefined>
): string | undefined {
  const joined = parts
    .map((p) => (p ?? "").trim())
    .filter(Boolean)
    .join(" — ");
  if (!joined) return undefined;
  return joined.length > USE_CASE_MAX ? joined.slice(0, USE_CASE_MAX) : joined;
}

function attr(value: string | undefined): string | undefined {
  const trimmed = (value ?? "").trim();
  return trimmed || undefined;
}

export function buildBrevoContactBody(
  lead: BrevoLeadInput,
): BrevoContactBody | null {
  const email = lead.email.trim().toLowerCase();
  if (!email) return null;

  const split = lead.name ? splitPersonName(lead.name) : { firstName: "", lastName: "" };
  const firstName = attr(lead.firstName) ?? attr(split.firstName);
  const lastName = attr(lead.lastName) ?? attr(split.lastName);
  const sms = lead.phone ? toBrevoSms(lead.phone) : undefined;
  const leadSource = attr(lead.leadSource);
  const useCase = joinUseCase(lead.useCase);

  const attributes: Record<string, string> = {};
  if (firstName) attributes.FIRSTNAME = firstName;
  if (lastName) attributes.LASTNAME = lastName;
  if (sms) attributes.SMS = sms;
  if (leadSource) attributes.LEAD_SOURCE = leadSource;
  if (useCase) attributes.USE_CASE = useCase;

  const listId =
    Number.isInteger(lead.listId) && lead.listId > 0 ? lead.listId : 0;
  if (!listId) return null;

  return {
    email,
    updateEnabled: true,
    listIds: [listId],
    attributes,
  };
}

/**
 * Create-or-update a Brevo contact on the given list. Never throws. Callers
 * should fire-and-forget (`captureBrevoLead`) so the visitor isn't blocked.
 */
export async function upsertBrevoLead(
  lead: BrevoLeadInput,
  deps: UpsertBrevoLeadDeps = {},
): Promise<void> {
  const apiKey = (deps.apiKey ?? process.env.BREVO_API_KEY ?? "").trim();
  if (!apiKey) {
    console.error("[brevo] BREVO_API_KEY is not set — skipping contact upsert");
    return;
  }

  const body = buildBrevoContactBody(lead);
  if (!body) return;

  const fetchImpl = deps.fetchImpl ?? fetch;
  try {
    const res = await fetchImpl(BREVO_CONTACTS_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error("[brevo] upsert failed:", res.status, detail);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    console.error("[brevo] upsert failed:", message);
  }
}

/** Non-blocking wrapper used by form routes. */
export function captureBrevoLead(lead: BrevoLeadInput): void {
  void upsertBrevoLead(lead);
}
