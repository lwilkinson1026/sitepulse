import assert from "node:assert/strict";
import test from "node:test";
import {
  BREVO_CONTACTS_URL,
  BREVO_LEAD_LIST_ID,
  buildBrevoContactBody,
  joinUseCase,
  splitPersonName,
  toBrevoSms,
  upsertBrevoLead,
} from "./brevo.ts";

test("splitPersonName uses the first token as FIRSTNAME", () => {
  assert.deepEqual(splitPersonName("Jane Doe"), {
    firstName: "Jane",
    lastName: "Doe",
  });
  assert.deepEqual(splitPersonName("Jane"), {
    firstName: "Jane",
    lastName: "",
  });
  assert.deepEqual(splitPersonName("  Mary Jane Watson  "), {
    firstName: "Mary",
    lastName: "Jane Watson",
  });
});

test("toBrevoSms normalizes US numbers to E.164 and omits junk", () => {
  assert.equal(toBrevoSms("(509) 555-1234"), "+15095551234");
  assert.equal(toBrevoSms("+1 509 555 1234"), "+15095551234");
  assert.equal(toBrevoSms("5095551234"), "+15095551234");
  assert.equal(toBrevoSms("0015095551234"), "+15095551234");
  assert.equal(toBrevoSms("555-01"), undefined);
  assert.equal(toBrevoSms("1234567890123456"), undefined);
});

test("joinUseCase drops blanks and caps length", () => {
  assert.equal(joinUseCase("Subscriptions", "12V logger"), "Subscriptions — 12V logger");
  assert.equal(joinUseCase("", "  "), undefined);
  assert.equal(joinUseCase(undefined, "only this"), "only this");
  const long = "x".repeat(600);
  assert.equal(joinUseCase(long)?.length, 500);
});

test("buildBrevoContactBody maps attributes and lowercases email", () => {
  const body = buildBrevoContactBody({
    email: "  Lead@Example.com ",
    name: "Jane Doe",
    phone: "(509) 555-1234",
    leadSource: "contact",
    useCase: "Subscriptions & pricing — need a unit for a logger",
  });
  assert.ok(body);
  assert.deepEqual(body, {
    email: "lead@example.com",
    updateEnabled: true,
    listIds: [BREVO_LEAD_LIST_ID],
    attributes: {
      FIRSTNAME: "Jane",
      LASTNAME: "Doe",
      SMS: "+15095551234",
      LEAD_SOURCE: "contact",
      USE_CASE: "Subscriptions & pricing — need a unit for a logger",
    },
  });
});

test("buildBrevoContactBody omits empty fields so upserts do not wipe them", () => {
  const body = buildBrevoContactBody({
    email: "landon@hostshare.co",
    firstName: "Landon",
    leadSource: "newsletter",
    phone: "555",
  });
  assert.ok(body);
  assert.deepEqual(body.attributes, {
    FIRSTNAME: "Landon",
    LEAD_SOURCE: "newsletter",
  });
  assert.equal("SMS" in body.attributes, false);
  assert.equal("LASTNAME" in body.attributes, false);
  assert.equal("USE_CASE" in body.attributes, false);
});

test("buildBrevoContactBody rejects a blank email", () => {
  assert.equal(buildBrevoContactBody({ email: "  ", leadSource: "contact" }), null);
});

test("upsertBrevoLead POSTs to /v3/contacts with updateEnabled and list 4", async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetchImpl: typeof fetch = async (url, init) => {
    calls.push({ url: String(url), init: init ?? {} });
    return new Response(null, { status: 201 });
  };

  await upsertBrevoLead(
    {
      email: "Lead@Example.com",
      name: "Jane Doe",
      phone: "(509) 555-1234",
      leadSource: "contact",
      useCase: "Technical / specs",
    },
    { apiKey: "test-key", fetchImpl },
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, BREVO_CONTACTS_URL);
  const headers = new Headers(calls[0].init.headers);
  assert.equal(headers.get("api-key"), "test-key");
  assert.equal(headers.get("content-type"), "application/json");
  const payload = JSON.parse(String(calls[0].init.body));
  assert.equal(payload.updateEnabled, true);
  assert.deepEqual(payload.listIds, [4]);
  assert.equal(payload.email, "lead@example.com");
  assert.equal(payload.attributes.SMS, "+15095551234");
});

test("upsertBrevoLead skips fetch when the API key is missing", async () => {
  let called = false;
  await upsertBrevoLead(
    { email: "a@b.com", leadSource: "contact" },
    {
      apiKey: "",
      fetchImpl: async () => {
        called = true;
        return new Response("");
      },
    },
  );
  assert.equal(called, false);
});

test("upsertBrevoLead swallows HTTP and network errors", async () => {
  await upsertBrevoLead(
    { email: "a@b.com", leadSource: "contact" },
    {
      apiKey: "test-key",
      fetchImpl: async () => new Response("bad request", { status: 400 }),
    },
  );
  await upsertBrevoLead(
    { email: "a@b.com", leadSource: "contact" },
    {
      apiKey: "test-key",
      fetchImpl: async () => {
        throw new Error("network down");
      },
    },
  );
});

test("upsertBrevoLead error logs never include the API key", async () => {
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  };
  try {
    await upsertBrevoLead(
      { email: "a@b.com", leadSource: "contact" },
      {
        apiKey: "super-secret-key",
        fetchImpl: async () => new Response("unauthorized", { status: 401 }),
      },
    );
  } finally {
    console.error = original;
  }
  const dumped = lines.join("\n");
  assert.match(dumped, /\[brevo\] upsert failed/);
  assert.equal(dumped.includes("super-secret-key"), false);
});
