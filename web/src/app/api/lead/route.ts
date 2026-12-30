import { NextRequest, NextResponse } from "next/server";
import {
  formatAttributionLines,
  toAnalyticsProps,
  TRACKING_PARAM_KEYS,
} from "@/lib/attribution";
import { brevoLeadListId, captureBrevoLead } from "@/lib/brevo";
import { isHoneypot } from "@/lib/newsletter";
import {
  availabilityLeadSource,
  isInServiceAreaZip,
  parseLeadInput,
  serviceStateForZip,
} from "@/lib/lead";
import {
  attributionFromRequest,
  clickIdsFromRequest,
  clientIpFromRequest,
  clientUserAgentFromRequest,
  eventSourceUrlFromRequest,
  sendMetaCapiEvent,
} from "@/lib/meta-capi";
import { notifyTeam } from "@/lib/notify";
import { PRODUCT } from "@/lib/tracking";

export const runtime = "nodejs";

/**
 * Availability lead from the landing-page /plan first-screen form.
 * Emails the team via Resend (or logs if unset), upserts into Brevo list 4
 * when an email is present, and fires Meta CAPI Lead with the browser event_id.
 * Brevo is awaited (bounded timeout) so Vercel does not freeze the fetch;
 * a missing key or API error still never fails the form for the visitor.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseLeadInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { name, phone, email, zip, website, eventId, source, utm } = parsed.value;

  // Silently accept-and-drop bot submissions so they don't learn anything.
  if (isHoneypot(website)) {
    return NextResponse.json({ ok: true, in_service_area: false });
  }

  // Phone-only leads have no Brevo email key; notifyTeam still records them.
  if (email) {
    await captureBrevoLead({
      email,
      name,
      phone,
      leadSource: availabilityLeadSource(source),
      listId: brevoLeadListId(),
    });
  }

  const rec = body as Record<string, unknown>;
  const path = source === "plan" ? "/plan" : "/";
  const attr = attributionFromRequest(req);
  const clickIds = clickIdsFromRequest(req, rec);
  const attrLines = formatAttributionLines(attr);
  const analytics = toAnalyticsProps(attr);
  const inServiceArea = isInServiceAreaZip(zip);
  const state = serviceStateForZip(zip);
  const replyTo = email || undefined;

  const utmLines: Array<readonly [string, string]> = [];
  for (const key of TRACKING_PARAM_KEYS) {
    const value = analytics[key] || utm[key];
    if (value) utmLines.push([key, value]);
  }

  // CAPI first so event_time is close to the browser Pixel Lead (same event_id).
  if (eventId) {
    void sendMetaCapiEvent({
      eventName: "Lead",
      eventId,
      eventSourceUrl: eventSourceUrlFromRequest(req, rec, path),
      user: {
        email: email || undefined,
        phone: phone || undefined,
        firstName: name.split(/\s+/)[0],
        zip,
        state: state ?? undefined,
        fbp: clickIds.fbp,
        fbc: clickIds.fbc,
        fbclid: typeof rec.fbclid === "string" ? rec.fbclid : utm.fbclid,
        clientIp: clientIpFromRequest(req),
        clientUserAgent: clientUserAgentFromRequest(req),
      },
      custom: {
        content_name: PRODUCT.content_name,
        content_ids: PRODUCT.content_ids,
        content_category: "availability",
        value: PRODUCT.value_monthly,
        currency: PRODUCT.currency,
      },
    });
  }

  await notifyTeam(
    "lead",
    `Sitepulse availability — ${name} — ${zip}`,
    [
      ["Name", name],
      ["Phone", phone || "(none)"],
      ["Email", email || "(none)"],
      ["ZIP", zip],
      ["Service area", state ? `${state} (covered)` : "Outside ID · OR · WA · MT"],
      ["Source", source],
      ...attrLines,
      ...utmLines,
    ],
    replyTo,
  );

  return NextResponse.json({ ok: true, in_service_area: inServiceArea });
}
