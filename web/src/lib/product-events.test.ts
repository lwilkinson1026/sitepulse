import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  ctaClickedProperties,
  formStartedProperties,
  PRODUCT_EVENTS,
  safeHref,
} from "./product-events.ts";

const here = dirname(fileURLToPath(import.meta.url));

test("product event names stay stable", () => {
  assert.equal(PRODUCT_EVENTS.cta_clicked, "cta_clicked");
  assert.equal(PRODUCT_EVENTS.form_started, "form_started");
});

test("safeHref strips query strings so PII cannot ride along", () => {
  assert.equal(safeHref("/plan#order?email=alex@example.com"), "/plan#order");
  assert.equal(safeHref("/plan?email=alex@example.com#order"), "/plan#order");
  assert.equal(
    safeHref("https://sitepulse.space/contact?phone=2085550100"),
    "/contact",
  );
  assert.equal(safeHref("/plan"), "/plan");
  assert.equal(safeHref(undefined), undefined);
  assert.equal(safeHref(""), undefined);
});

test("cta_clicked properties are labels, location, href, pathname only", () => {
  const props = ctaClickedProperties({
    cta_label: " Get started ",
    cta_location: "hero",
    href: "/plan#order?utm_content=secret",
    pathname: "/",
  });
  assert.deepEqual(Object.keys(props).sort(), [
    "cta_label",
    "cta_location",
    "href",
    "pathname",
  ]);
  assert.equal(props.cta_label, "Get started");
  assert.equal(props.cta_location, "hero");
  assert.equal(props.href, "/plan#order");
  assert.equal(props.pathname, "/");
  assert.equal(JSON.stringify(props).includes("@"), false);
});

test("form_started properties never include a typed value", () => {
  const props = formStartedProperties({
    form_name: "availability",
    first_field: "zip",
    pathname: "/plan",
  });
  assert.deepEqual(props, {
    form_name: "availability",
    first_field: "zip",
    pathname: "/plan",
  });
});

test("PostHog init enables autocapture, rageclick, and exceptions", () => {
  const src = readFileSync(join(here, "track-client.ts"), "utf8");
  assert.match(src, /autocapture:\s*true/);
  assert.match(src, /rageclick:\s*true/);
  assert.match(src, /capture_exceptions:\s*true/);
  assert.match(src, /capture_pageview:\s*false/);
  assert.match(src, /capture_pageleave:\s*true/);
  assert.doesNotMatch(src, /autocapture:\s*false/);
});
