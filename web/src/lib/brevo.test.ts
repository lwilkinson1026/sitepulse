import assert from "node:assert/strict";
import test from "node:test";
import {
  BREVO_CONTACTS_URL,
  BREVO_UPSERT_TIMEOUT_MS,
  DEFAULT_BREVO_LEAD_LIST_ID,
  DEFAULT_BREVO_NEWSLETTER_LIST_ID,
  brevoLeadListId,
  brevoNewsletterListId,
  buildBrevoContactBody,
  captureBrevoLead,
  fetchWithBoundedTimeout,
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

test("list id defaults are 4 (leads) and 7 (newsletter + field guide)", () => {
  const prevLead = process.env.BREVO_LEAD_LIST_ID;
  const prevNews = process.env.BREVO_NEWSLETTER_LIST_ID;
  delete process.env.BREVO_LEAD_LIST_ID;
  delete process.env.BREVO_NEWSLETTER_LIST_ID;
  try {
    assert.equal(DEFAULT_BREVO_LEAD_LIST_ID, 4);
    assert.equal(DEFAULT_BREVO_NEWSLETTER_LIST_ID, 7);
    assert.equal(brevoLeadListId(), 4);
    assert.equal(brevoNewsletterListId(), 7);
  } finally {
    if (prevLead !== undefined) process.env.BREVO_LEAD_LIST_ID = prevLead;
    else delete process.env.BREVO_LEAD_LIST_ID;
    if (prevNews !== undefined) process.env.BREVO_NEWSLETTER_LIST_ID = prevNews;
    else delete process.env.BREVO_NEWSLETTER_LIST_ID;
  }
});

test("list ids are env-overridable and ignore junk", () => {
  const prevLead = process.env.BREVO_LEAD_LIST_ID;
  const prevNews = process.env.BREVO_NEWSLETTER_LIST_ID;
  process.env.BREVO_LEAD_LIST_ID = "12";
  process.env.BREVO_NEWSLETTER_LIST_ID = "not-a-number";
  try {
    assert.equal(brevoLeadListId(), 12);
    assert.equal(brevoNewsletterListId(), DEFAULT_BREVO_NEWSLETTER_LIST_ID);
  } finally {
    if (prevLead !== undefined) process.env.BREVO_LEAD_LIST_ID = prevLead;
    else delete process.env.BREVO_LEAD_LIST_ID;
    if (prevNews !== undefined) process.env.BREVO_NEWSLETTER_LIST_ID = prevNews;
    else delete process.env.BREVO_NEWSLETTER_LIST_ID;
  }
});

test("buildBrevoContactBody maps attributes and lowercases email", () => {
  const body = buildBrevoContactBody({
    email: "  Lead@Example.com ",
    name: "Jane Doe",
    phone: "(509) 555-1234",
    leadSource: "contact",
    useCase: "Subscriptions & pricing — need a unit for a logger",
    listId: DEFAULT_BREVO_LEAD_LIST_ID,
  });
  assert.ok(body);
  assert.deepEqual(body, {
    email: "lead@example.com",
    updateEnabled: true,
    listIds: [4],
    attributes: {
      FIRSTNAME: "Jane",
      LASTNAME: "Doe",
      SMS: "+15095551234",
      LEAD_SOURCE: "contact",
      USE_CASE: "Subscriptions & pricing — need a unit for a logger",
    },
  });
});

test("availability lead maps to list 4 with SMS and no ZIP attribute", () => {
  const body = buildBrevoContactBody({
    email: "alex@example.com",
    name: "Alex Rivera",
    phone: "208-555-0199",
    leadSource: "Website /plan availability",
    listId: DEFAULT_BREVO_LEAD_LIST_ID,
  });
  assert.ok(body);
  assert.deepEqual(body.listIds, [4]);
  assert.equal(body.attributes.LEAD_SOURCE, "Website /plan availability");
  assert.equal(body.attributes.FIRSTNAME, "Alex");
  assert.equal(body.attributes.LASTNAME, "Rivera");
  assert.equal(body.attributes.SMS, "+12085550199");
  assert.equal("ZIP" in body.attributes, false);
  assert.equal("USE_CASE" in body.attributes, false);
});

test("newsletter and field-guide bodies target list 7, not list 4", () => {
  const newsletter = buildBrevoContactBody({
    email: "landon@hostshare.co",
    firstName: "Landon",
    leadSource: "newsletter",
    listId: DEFAULT_BREVO_NEWSLETTER_LIST_ID,
  });
  assert.ok(newsletter);
  assert.deepEqual(newsletter.listIds, [7]);
  assert.equal(newsletter.attributes.LEAD_SOURCE, "newsletter");

  const guide = buildBrevoContactBody({
    email: "landon@hostshare.co",
    leadSource: "field-guide",
    listId: DEFAULT_BREVO_NEWSLETTER_LIST_ID,
  });
  assert.ok(guide);
  assert.deepEqual(guide.listIds, [7]);
  assert.equal(guide.attributes.LEAD_SOURCE, "field-guide");
});

test("buildBrevoContactBody omits empty fields so upserts do not wipe them", () => {
  const body = buildBrevoContactBody({
    email: "landon@hostshare.co",
    firstName: "Landon",
    leadSource: "newsletter",
    phone: "555",
    listId: DEFAULT_BREVO_NEWSLETTER_LIST_ID,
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

test("buildBrevoContactBody rejects a blank email or list id", () => {
  assert.equal(
    buildBrevoContactBody({ email: "  ", leadSource: "contact", listId: 4 }),
    null,
  );
  assert.equal(
    buildBrevoContactBody({ email: "a@b.com", leadSource: "contact", listId: 0 }),
    null,
  );
});

test("upsertBrevoLead POSTs to /v3/contacts with updateEnabled and the given list", async () => {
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
      listId: DEFAULT_BREVO_LEAD_LIST_ID,
    },
    { apiKey: "test-key", fetchImpl },
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, BREVO_CONTACTS_URL);
  const headers = new Headers(calls[0].init.headers);
  assert.equal(headers.get("api-key"), "test-key");
  assert.equal(headers.get("content-type"), "application/json");
  assert.equal(calls[0].init.signal instanceof AbortSignal, true);
  const payload = JSON.parse(String(calls[0].init.body));
  assert.equal(payload.updateEnabled, true);
  assert.deepEqual(payload.listIds, [4]);
  assert.equal(payload.email, "lead@example.com");
  assert.equal(payload.attributes.SMS, "+15095551234");
  assert.equal(payload.attributes.LEAD_SOURCE, "contact");
  assert.equal(typeof payload.attributes.SMS, "string");
  assert.equal(typeof payload.attributes.LEAD_SOURCE, "string");
  assert.equal("ZIP" in payload.attributes, false);

  await upsertBrevoLead(
    {
      email: "news@example.com",
      firstName: "Pat",
      leadSource: "newsletter",
      listId: DEFAULT_BREVO_NEWSLETTER_LIST_ID,
    },
    { apiKey: "test-key", fetchImpl },
  );
  const newsPayload = JSON.parse(String(calls[1].init.body));
  assert.deepEqual(newsPayload.listIds, [7]);
  assert.equal(newsPayload.attributes.LEAD_SOURCE, "newsletter");
});

test("upsertBrevoLead skips fetch when the API key is missing", async () => {
  let called = false;
  await upsertBrevoLead(
    { email: "a@b.com", leadSource: "contact", listId: 4 },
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
    { email: "a@b.com", leadSource: "contact", listId: 4 },
    {
      apiKey: "test-key",
      fetchImpl: async () => new Response("bad request", { status: 400 }),
    },
  );
  await upsertBrevoLead(
    { email: "a@b.com", leadSource: "contact", listId: 4 },
    {
      apiKey: "test-key",
      fetchImpl: async () => {
        throw new Error("network down");
      },
    },
  );
});

test("upsertBrevoLead logs non-2xx status and response body", async () => {
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  };
  try {
    await upsertBrevoLead(
      { email: "a@b.com", leadSource: "contact", listId: 4 },
      {
        apiKey: "test-key",
        fetchImpl: async () =>
          new Response(
            '{"code":"invalid_parameter","message":"Invalid attributes"}',
            { status: 400 },
          ),
      },
    );
  } finally {
    console.error = original;
  }
  const dumped = lines.join("\n");
  assert.match(dumped, /\[brevo\] upsert failed:/);
  assert.match(dumped, /400/);
  assert.match(dumped, /invalid_parameter/);
  assert.match(dumped, /Invalid attributes/);
});

test("upsertBrevoLead error logs never include the API key", async () => {
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  };
  try {
    await upsertBrevoLead(
      { email: "a@b.com", leadSource: "contact", listId: 4 },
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
  assert.match(dumped, /401/);
  assert.match(dumped, /unauthorized/);
  assert.equal(dumped.includes("super-secret-key"), false);
});

test("captureBrevoLead awaits the upsert instead of fire-and-forget", async () => {
  let finished = false;
  const fetchImpl: typeof fetch = async () => {
    await new Promise((resolve) => setTimeout(resolve, 40));
    finished = true;
    return new Response(null, { status: 204 });
  };
  await captureBrevoLead(
    { email: "a@b.com", leadSource: "contact", listId: 4 },
    { apiKey: "test-key", fetchImpl },
  );
  assert.equal(finished, true);
});

test("upsertBrevoLead aborts a hung request and logs the timeout", async () => {
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  };
  const started = Date.now();
  try {
    await upsertBrevoLead(
      { email: "a@b.com", leadSource: "contact", listId: 4 },
      {
        apiKey: "test-key",
        timeoutMs: 40,
        fetchImpl: () => new Promise(() => {}),
      },
    );
  } finally {
    console.error = original;
  }
  assert.equal(Date.now() - started < 1000, true);
  const dumped = lines.join("\n");
  assert.match(dumped, /\[brevo\] upsert timed out after 40ms/);
  assert.equal(dumped.includes("test-key"), false);
});

test("fetchWithBoundedTimeout aborts the in-flight request", async () => {
  let aborted = false;
  await assert.rejects(
    () =>
      fetchWithBoundedTimeout(
        (_url, init) =>
          new Promise((_, reject) => {
            init?.signal?.addEventListener("abort", () => {
              aborted = true;
              reject(new DOMException("The operation was aborted.", "AbortError"));
            });
          }),
        BREVO_CONTACTS_URL,
        { method: "POST" },
        30,
      ),
    (err: unknown) => {
      assert.equal(err instanceof Error, true);
      if (err instanceof Error) {
        assert.equal(err.name, "TimeoutError");
      }
      return true;
    },
  );
  assert.equal(aborted, true);
});

test("default upsert timeout is 8 seconds", () => {
  assert.equal(BREVO_UPSERT_TIMEOUT_MS, 8000);
});

test("upsertBrevoLead logs a missing API key without fetching", async () => {
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  };
  let called = false;
  try {
    await upsertBrevoLead(
      { email: "a@b.com", leadSource: "contact", listId: 4 },
      {
        apiKey: "  ",
        fetchImpl: async () => {
          called = true;
          return new Response("");
        },
      },
    );
  } finally {
    console.error = original;
  }
  assert.equal(called, false);
  assert.match(lines.join("\n"), /BREVO_API_KEY is not set/);
});
