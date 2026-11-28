"use client";

import { useState, type FormEvent } from "react";
import { BrandHeader, useLanguage } from "./language";
import styles from "./pilot-signup.module.css";

export function PilotSignup({ source }: { source: "app" | "qr" }) {
  const { labels } = useLanguage();
  const [method, setMethod] = useState<"email" | "line">("email");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<"pilotLimit" | "pilotInvalid" | "pilotError" | "pilotConnection">();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const contact = String(data.get("contact") ?? "").trim();
    setError(undefined);
    setStatus("sending");
    try {
      const response = await fetch("/api/pilot", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: data.get("firstName"), [method === "email" ? "email" : "lineId"]: contact,
          nearWork: data.get("nearWork") === "yes", city: data.get("city"), source,
          consent: data.has("consent"), website: data.get("website"),
        }),
      });
      if (response.ok) {
        form.reset();
        setStatus("done");
        return;
      }
      setError(response.status === 429
        ? "pilotLimit"
        : response.status === 400 ? "pilotInvalid"
        : "pilotError");
    } catch {
      setError("pilotConnection");
    }
    setStatus("idle");
  }

  return <>
    {source === "qr" && <BrandHeader />}
    <section className={styles.card} aria-labelledby="pilot-heading">
      <h2 id="pilot-heading">{labels.pilotHeading}</h2>
      {status === "done" ? <p role="status" className={styles.success}>
        {labels.pilotThanks}
      </p> : <form className="stack" onSubmit={submit}>
        <label>{labels.firstName}
          <input name="firstName" autoComplete="given-name" maxLength={80} />
        </label>
        <label>{labels.contactMethod}
          <select value={method} onChange={(event) => setMethod(event.target.value === "line" ? "line" : "email")}>
            <option value="email">{labels.email}</option><option value="line">{labels.line}</option>
          </select>
        </label>
        <label>{method === "email" ? labels.emailAddress : labels.lineId}
          <input key={method} name="contact" type={method === "email" ? "email" : "text"}
            autoComplete={method === "email" ? "email" : "off"} autoCapitalize="none"
            pattern={method === "line" ? "[a-zA-Z0-9._\\-]{1,20}" : undefined}
            maxLength={method === "email" ? 254 : 20} required />
        </label>
        <label>{labels.nearWork}
          <select name="nearWork" defaultValue="" required>
            <option value="" disabled>{labels.select}</option>
            <option value="yes">{labels.yes}</option><option value="no">{labels.no}</option>
          </select>
        </label>
        <label>{labels.city}
          <select name="city" defaultValue="" required>
            <option value="" disabled>{labels.select}</option>
            <option value="bangkok">{labels.bangkok}</option>
            <option value="other-thai-city">{labels.otherThaiCity}</option>
            <option value="outside-thailand">{labels.outsideThailand}</option>
          </select>
        </label>
        <div className={styles.trap} aria-hidden="true">
          <label>{labels.website}<input name="website" autoComplete="off" tabIndex={-1} /></label>
        </div>
        <label className={styles.consent}>
          <input name="consent" type="checkbox" required />
          <span>{labels.consent}</span>
        </label>
        <p className={styles.note}>{labels.deletion}</p>
        {error && <p role="alert">{labels[error]}</p>}
        <button className={"primary " + styles.join} disabled={status === "sending"}>
          {status === "sending" ? labels.sending : labels.joinPilot}
        </button>
      </form>}
    </section>
  </>;
}
