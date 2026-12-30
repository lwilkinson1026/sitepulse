/**
 * Upsert website form contacts into Brevo. List 4 ("SitePulse leads") fires
 * the live sales nurture, so contact and availability submissions go there.
 * Field-guide and newsletter signups go to list 7 ("SitePulse newsletter +
 * field guide").
 * Never call this with real test addresses on list 4 during development —
 * unit-test with a mocked fetch instead.
 *
 * Callers must await `captureBrevoLead` / `upsertBrevoLead`. Fire-and-forget
 * is unsafe on Vercel serverless: the isolate is frozen as soon as the HTTP
 * response is sent, so an unawaited fetch is commonly never delivered.
 *
 * Failures are swallowed: a down Brevo or a missing key must not fail the form
 * for the visitor. The API key is server-only and is never logged.
 */

export const BREVO_CONTACTS_URL = "https://api.brevo.com/v3/contacts";
/** Contact form — sales nurture automation. */
export const DEFAULT_BREVO_LEAD_LIST_ID = 4;
/** Newsletter + field-guide — not the sales nurture list. */
export const DEFAULT_BREVO_NEWSLETTER_LIST_ID = 7;
/** Bound the wait so a hung Brevo never stalls the visitor response. */
export const BREVO_UPSERT_TIMEOUT_MS = 8000;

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
const ERROR_BODY_MAX = 300;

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
  timeoutMs?: number;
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

  // Only string attributes, and only keys Brevo accepts on this account:
  // FIRSTNAME / LASTNAME / SMS are built-in; LEAD_SOURCE / USE_CASE are
  // existing text attributes. Never send ZIP, numbers, or empty values —
  // unknown types 400 the whole upsert.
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

function isTimeoutError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return err.name === "TimeoutError" || err.name === "AbortError";
}

/**
 * Fetch with a hard deadline. Real `fetch` is aborted; a mock that ignores
 * `signal` still loses the race so the serverless handler can finish.
 * The timer is always cleared so a success path does not hold the isolate.
 */
export async function fetchWithBoundedTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`timed out after ${timeoutMs}ms`);
      err.name = "TimeoutError";
      reject(err);
      controller.abort();
    }, timeoutMs);
  });
  try {
    const request = Promise.resolve(
      fetchImpl(url, { ...init, signal: controller.signal }),
    );
    // If the timeout wins, aborting fetch may reject later — don't surface it.
    void request.catch(() => undefined);
    return await Promise.race([request, timeout]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/**
 * Create-or-update a Brevo contact on the given list. Never throws. Routes
 * must await this (or `captureBrevoLead`) so the request finishes before the
 * serverless invocation exits.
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
  if (!body) {
    if (lead.email.trim()) {
      console.error("[brevo] skipping upsert — invalid list id", lead.listId);
    }
    return;
  }

  const fetchImpl = deps.fetchImpl ?? fetch;
  const timeoutMs = deps.timeoutMs ?? BREVO_UPSERT_TIMEOUT_MS;
  try {
    const res = await fetchWithBoundedTimeout(
      fetchImpl,
      BREVO_CONTACTS_URL,
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify(body),
      },
      timeoutMs,
    );
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, ERROR_BODY_MAX);
      console.error("[brevo] upsert failed:", res.status, detail);
      return;
    }
  } catch (err) {
    if (isTimeoutError(err)) {
      console.error(`[brevo] upsert timed out after ${timeoutMs}ms`);
      return;
    }
    const message = err instanceof Error ? err.message : "unknown error";
    console.error("[brevo] upsert failed:", message);
  }
}

/** Awaited wrapper used by form routes. Never throws. */
export async function captureBrevoLead(
  lead: BrevoLeadInput,
  deps: UpsertBrevoLeadDeps = {},
): Promise<void> {
  await upsertBrevoLead(lead, deps);
}
