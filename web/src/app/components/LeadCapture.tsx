"use client";

import { useState } from "react";
import Link from "next/link";
import {
  toAnalyticsProps,
  TRACKING_PARAM_KEYS,
} from "@/lib/attribution";
import {
  metaIdsForRequest,
  readStoredAttribution,
} from "@/lib/attribution-browser";
import { captureEvent, identifyPerson, track, trackFormStartedFromEvent } from "@/lib/track-client";
import { newEventId } from "@/lib/tracking";
import { CtaLink } from "./CtaLink";

type Status = "idle" | "sending" | "sent" | "error";

const inputClass =
  "mt-1 w-full bg-black/50 border px-3 min-h-[44px] text-[16px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[var(--hi)] transition-colors";

export function LeadCapture({ source }: { source: "landing" | "plan" }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [inServiceArea, setInServiceArea] = useState<boolean | null>(null);
  const [zip, setZip] = useState("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const zipValue = String(data.get("zip") ?? "").trim();
    const eventId = newEventId("lead");
    const attr = readStoredAttribution();
    const utm = toAnalyticsProps(attr);
    const payload: Record<string, string> = {
      name,
      phone,
      email,
      zip: zipValue,
      website: String(data.get("website") ?? "").trim(),
      event_id: eventId,
      source,
      ...metaIdsForRequest(),
    };
    for (const key of TRACKING_PARAM_KEYS) {
      const value = utm[key];
      if (value) payload[key] = value;
    }

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        in_service_area?: boolean;
      };
      if (!res.ok) {
        throw new Error(body.error ?? "Something went wrong. Please try again.");
      }
      if (email) {
        void identifyPerson(email, { name, zip: zipValue, phone });
      }
      void captureEvent("lead_submitted", {
        lead_type: "availability",
        source,
        zip: zipValue,
        in_service_area: body.in_service_area ?? null,
        has_phone: Boolean(phone),
        has_email: Boolean(email),
        ...utm,
      });
      track("Lead", {
        event_id: eventId,
        email: email || undefined,
        phone: phone || undefined,
        firstName: name,
        zip: zipValue,
        extra: {
          lead_type: "availability",
          source,
          zip: zipValue,
        },
        capi: false,
      });
      setZip(zipValue);
      setInServiceArea(body.in_service_area ?? null);
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  if (status === "sent") {
    return (
      <div
        className="border p-4 sm:p-6 bg-black/70"
        style={{ borderColor: "var(--line-strong)" }}
        role="status"
      >
        <div className="mono text-[11px] tracking-[.2em] uppercase text-[var(--hi)]">
          {inServiceArea ? "In the service area" : "Request received"}
        </div>
        <h3 className="display mt-3 text-[22px] sm:text-[26px] tracking-[-.025em] leading-[1.15]">
          {inServiceArea
            ? "We'll follow up shortly."
            : "We'll check availability and get back to you."}
        </h3>
        <p className="mt-3 text-[14px] leading-[1.5] text-zinc-400">
          {inServiceArea
            ? `ZIP ${zip} is in ID · OR · WA · MT. We'll confirm a $299/mo subscription and next steps.`
            : `Thanks — a person will review ZIP ${zip || "you sent"} and reply.`}
        </p>
        {source === "landing" && (
          <CtaLink
            href="/plan#order"
            ctaLabel="Start a subscription"
            ctaLocation="availability_success"
            className="btn btn-ghost mt-5 min-h-[44px]"
          >
            Start a subscription <span>→</span>
          </CtaLink>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      onFocus={(e) => trackFormStartedFromEvent("availability", e)}
      onInput={(e) => trackFormStartedFromEvent("availability", e)}
      className="border p-3 sm:p-6 bg-black/70"
      style={{ borderColor: "var(--line-strong)" }}
      id="availability"
    >
      <div className="grid grid-cols-1 gap-2 sm:gap-2.5">
        <label className="block">
          <span className="mono text-[10px] tracking-[.16em] uppercase text-zinc-500">
            Name
          </span>
          <input
            name="name"
            type="text"
            required
            autoComplete="name"
            autoCapitalize="words"
            placeholder="Your name"
            className={inputClass}
            style={{ borderColor: "var(--line)" }}
          />
        </label>

        <div className="grid grid-cols-[1fr_5.5rem] gap-2 sm:gap-2.5">
          <label className="block min-w-0">
            <span className="mono text-[10px] tracking-[.16em] uppercase text-zinc-500">
              Phone
            </span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="208-555-0100"
              className={inputClass}
              style={{ borderColor: "var(--line)" }}
            />
          </label>
          <label className="block">
            <span className="mono text-[10px] tracking-[.16em] uppercase text-zinc-500">
              ZIP
            </span>
            <input
              name="zip"
              type="text"
              required
              autoComplete="postal-code"
              inputMode="numeric"
              maxLength={10}
              placeholder="83814"
              className={inputClass}
              style={{ borderColor: "var(--line)" }}
            />
          </label>
        </div>

        <label className="block">
          <span className="mono text-[10px] tracking-[.16em] uppercase text-zinc-500">
            Email <span className="text-zinc-600">(optional)</span>
          </span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@company.com"
            className={inputClass}
            style={{ borderColor: "var(--line)" }}
          />
        </label>
      </div>

      <p className="mt-1.5 text-[11px] leading-[1.35] text-zinc-600">
        Phone or email — one is enough.
      </p>

      {/* Honeypot — hidden from people, tempting to bots. */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {error && (
        <p className="mt-2 mono text-[12px] tracking-[.04em] text-red-400" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="btn btn-cy w-full justify-center mt-2.5 min-h-[48px] disabled:opacity-50"
      >
        {status === "sending" ? "Checking…" : "Check availability"}
      </button>
      <p className="mt-2 text-[11px] leading-[1.35] text-zinc-600">
        We&apos;ll use this to contact you about availability.{" "}
        <Link href="/privacy" className="text-zinc-500 underline hover:text-zinc-300">
          Privacy
        </Link>
      </p>
    </form>
  );
}
