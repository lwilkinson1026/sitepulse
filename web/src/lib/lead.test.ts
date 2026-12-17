import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  availabilityLeadSource,
  isInServiceAreaZip,
  LEAD_DESCRIPTION,
  LEAD_LOCATION,
  LEAD_OFFER,
  LEAD_SERVICE_AREA,
  normalizeZip,
  parseLeadInput,
  serviceStateForZip,
} from "./lead.ts";
import { RENT_MONTHLY_USD } from "./rental.ts";

const FORBIDDEN = [/\bincluded\b/i, /\brent\b/i, /Reserve from \$100/i, /— SITEPULSE/i];

function valid(over: Record<string, unknown> = {}) {
  return {
    name: "Alex Rivera",
    phone: "208-555-0199",
    email: "alex@example.com",
    zip: "83814",
    event_id: "lead:test",
    source: "landing",
    utm_source: "facebook",
    utm_medium: "paid_social",
    utm_campaign: "cda-power",
    ...over,
  };
}

test("offer line stays locked to the subscription price", () => {
  assert.equal(LEAD_OFFER, `Power + Wi-Fi anywhere. $${RENT_MONTHLY_USD}/mo.`);
});

test("copy never uses forbidden rental / deposit wording", () => {
  const copy = [LEAD_OFFER, LEAD_DESCRIPTION, LEAD_LOCATION, LEAD_SERVICE_AREA].join("\n");
  for (const re of FORBIDDEN) {
    assert.equal(re.test(copy), false, `matched ${re}`);
  }
});

test("privacy policy copy avoids forbidden wording", () => {
  const privacy = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "../app/privacy/page.tsx"),
    "utf8",
  );
  for (const re of FORBIDDEN) {
    assert.equal(re.test(privacy), false, `matched ${re}`);
  }
  assert.match(privacy, /hello@sitepulse\.space/);
  assert.match(privacy, /Meta lead ads/);
  assert.match(privacy, /PostHog/);
});

test("normalizeZip accepts 5-digit and ZIP+4", () => {
  assert.equal(normalizeZip("83814"), "83814");
  assert.equal(normalizeZip("83814-1234"), "83814");
  assert.equal(normalizeZip("83814 1234"), "83814");
  assert.equal(normalizeZip("8381"), undefined);
  assert.equal(normalizeZip(""), undefined);
});

test("serviceStateForZip covers ID OR WA MT and rejects others", () => {
  assert.equal(serviceStateForZip("83814"), "ID");
  assert.equal(serviceStateForZip("97201"), "OR");
  assert.equal(serviceStateForZip("98101"), "WA");
  assert.equal(serviceStateForZip("59715"), "MT");
  assert.equal(serviceStateForZip("10001"), null);
  assert.equal(isInServiceAreaZip("83814"), true);
  assert.equal(isInServiceAreaZip("90210"), false);
});

test("parseLeadInput accepts phone-only or email-only", () => {
  const phoneOnly = parseLeadInput(valid({ email: "" }));
  assert.equal(phoneOnly.ok, true);
  if (phoneOnly.ok) {
    assert.equal(phoneOnly.value.email, "");
    assert.equal(phoneOnly.value.zip, "83814");
    assert.equal(phoneOnly.value.utm.utm_source, "facebook");
  }

  const emailOnly = parseLeadInput(valid({ phone: "" }));
  assert.equal(emailOnly.ok, true);
  if (emailOnly.ok) {
    assert.equal(emailOnly.value.phone, "");
    assert.equal(emailOnly.value.email, "alex@example.com");
  }
});

test("parseLeadInput requires name, ZIP, and a way to reach them", () => {
  assert.equal(parseLeadInput(valid({ name: "" })).ok, false);
  assert.equal(parseLeadInput(valid({ zip: "12" })).ok, false);
  assert.equal(parseLeadInput(valid({ phone: "", email: "" })).ok, false);
  assert.equal(parseLeadInput(valid({ phone: "123", email: "" })).ok, false);
  assert.equal(parseLeadInput(valid({ phone: "", email: "not-an-email" })).ok, false);
});

test("availabilityLeadSource names the form for Brevo", () => {
  assert.equal(availabilityLeadSource("plan"), "Website /plan availability");
  assert.equal(availabilityLeadSource("landing"), "Website landing availability");
  assert.equal(availabilityLeadSource("hero"), "Website hero availability");
});

test("parseLeadInput lowercases email and keeps a honeypot field", () => {
  const parsed = parseLeadInput(valid({ email: "  Alex@Example.COM ", website: "http://bot" }));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.value.email, "alex@example.com");
    assert.equal(parsed.value.website, "http://bot");
  }
});
