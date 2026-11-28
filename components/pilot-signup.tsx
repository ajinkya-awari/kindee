"use client";

import { useState, type FormEvent } from "react";
import styles from "./pilot-signup.module.css";

export function PilotSignup({ source }: { source: "app" | "qr" }) {
  const [method, setMethod] = useState<"email" | "line">("email");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const contact = String(data.get("contact") ?? "").trim();
    setError("");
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
        ? "ลองใหม่อีกครั้งในหนึ่งชั่วโมง · Too many sign-ups from this network. Try again in an hour."
        : response.status === 400 ? "กรุณาตรวจสอบข้อมูล · Check your details and try again."
        : "ส่งไม่สำเร็จ กรุณาลองอีกครั้ง · Couldn’t submit. Please try again.");
    } catch {
      setError("กรุณาตรวจสอบการเชื่อมต่อ · Check your connection and try again.");
    }
    setStatus("idle");
  }

  return <section className={styles.card} aria-labelledby="pilot-heading">
    <h2 id="pilot-heading">Join the KinDee pilot <span lang="th">ร่วมทดลองใช้ KinDee</span></h2>
    {status === "done" ? <p role="status" className={styles.success}>
      ขอบคุณที่ลงชื่อร่วมทดลองใช้ · Thanks for joining the pilot.
    </p> : <form className="stack" onSubmit={submit}>
      <label>ชื่อเล่น (ไม่บังคับ) · First name (optional)
        <input name="firstName" autoComplete="given-name" maxLength={80} />
      </label>
      <label>ช่องทางติดต่อ · Contact method
        <select value={method} onChange={(event) => setMethod(event.target.value === "line" ? "line" : "email")}>
          <option value="email">อีเมล · Email</option><option value="line">ไลน์ · LINE ID</option>
        </select>
      </label>
      <label>{method === "email" ? "อีเมล · Email address" : "ไลน์ไอดี · LINE ID"}
        <input key={method} name="contact" type={method === "email" ? "email" : "text"}
          autoComplete={method === "email" ? "email" : "off"} autoCapitalize="none"
          pattern={method === "line" ? "[a-zA-Z0-9._\\-]{1,20}" : undefined}
          maxLength={method === "email" ? 254 : 20} required />
      </label>
      <label>ปกติฉันซื้ออาหารกลางวันใกล้ที่ทำงาน · I usually buy lunch near work
        <select name="nearWork" defaultValue="" required>
          <option value="" disabled>เลือก · Select</option>
          <option value="yes">ใช่ · Yes</option><option value="no">ไม่ใช่ · No</option>
        </select>
      </label>
      <label>เมือง · City
        <select name="city" defaultValue="" required>
          <option value="" disabled>เลือก · Select</option>
          <option value="bangkok">กรุงเทพฯ · Bangkok</option>
          <option value="other-thai-city">เมืองอื่นในไทย · Other Thai city</option>
          <option value="outside-thailand">นอกประเทศไทย · Outside Thailand</option>
        </select>
      </label>
      <div className={styles.trap} aria-hidden="true">
        <label>Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
      </div>
      <label className={styles.consent}>
        <input name="consent" type="checkbox" required />
        <span><span lang="th">ฉันยินยอมให้ KinDee ติดต่อเกี่ยวกับการทดลองใช้ระยะสั้น และขอให้ลบข้อมูลได้ทุกเมื่อ</span>
          KinDee may contact me about a short pilot. I can ask to be deleted anytime.</span>
      </label>
      <p className={styles.note}>ขอลบข้อมูลได้ที่ทีม KinDee ในงาน หรือตอบกลับข้อความเชิญ · Ask the KinDee team at the venue or reply to your pilot invitation to request deletion.</p>
      {error && <p role="alert">{error}</p>}
      <button className={"primary " + styles.join} disabled={status === "sending"}>
        {status === "sending" ? "กำลังส่ง · Sending…" : "ลงชื่อร่วมทดลองใช้ · Join the pilot"}
      </button>
    </form>}
  </section>;
}
