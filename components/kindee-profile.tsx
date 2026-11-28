"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { deleteLocalProfile, healthNoteLimit, localProfileKey, readLocalProfile, saveLocalProfile } from "../lib/local-profile";
import { BrandHeader, useLanguage } from "./language";
import styles from "./kindee-profile.module.css";

const copy = {
  en: {
    title: "Your health profile", intro: "Keep a private note about a current health condition. Your food diary uses the standard Sodium & Sugar Score.",
    label: "Current health conditions (optional)", consent: "I agree to save this note in this browser on this device.",
    save: "Save note", edit: "Edit note", remove: "Delete note", skip: "Skip and return home", home: "Return home", cancel: "Cancel",
    existing: "A health note is saved on this device.", deleted: "Your note has been deleted.", error: "Your browser could not change the saved note. Check your storage settings and try again.",
  },
  th: {
    title: "โปรไฟล์สุขภาพของคุณ", intro: "จดภาวะสุขภาพปัจจุบันไว้เป็นบันทึกส่วนตัว สมุดบันทึกอาหารของคุณใช้คะแนนโซเดียมและน้ำตาลตามเกณฑ์มาตรฐาน",
    label: "ภาวะสุขภาพปัจจุบัน (ไม่บังคับ)", consent: "ฉันยินยอมให้บันทึกข้อความนี้ในเบราว์เซอร์บนอุปกรณ์นี้",
    save: "บันทึกข้อความ", edit: "แก้ไขบันทึก", remove: "ลบบันทึก", skip: "ข้ามและกลับหน้าหลัก", home: "กลับหน้าหลัก", cancel: "ยกเลิก",
    existing: "บันทึกสุขภาพของคุณอยู่ในอุปกรณ์นี้", deleted: "ลบบันทึกของคุณแล้ว", error: "เบราว์เซอร์แก้ไขบันทึกไม่ได้ โปรดตรวจสอบการตั้งค่าพื้นที่จัดเก็บแล้วลองอีกครั้ง",
  },
};

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === localProfileKey) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(localProfileKey, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(localProfileKey, listener);
  };
}

function currentNote() {
  try {
    return readLocalProfile(window.localStorage);
  } catch {
    return "";
  }
}

export function KinDeeProfile() {
  const { language } = useLanguage();
  const t = copy[language];
  const saved = useSyncExternalStore(subscribe, currentNote, () => "");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"deleted" | "error" | null>(null);

  function reset() {
    setEditing(false);
    setConsent(false);
    setDraft("");
    setStatus(null);
  }

  function save() {
    try {
      if (!saveLocalProfile(window.localStorage, draft, consent)) return;
      reset();
      window.dispatchEvent(new Event(localProfileKey));
    } catch {
      setStatus("error");
    }
  }

  function remove() {
    try {
      deleteLocalProfile(window.localStorage);
      reset();
      setStatus("deleted");
      window.dispatchEvent(new Event(localProfileKey));
    } catch {
      setStatus("error");
    }
  }

  return <main className={styles.page}>
    <BrandHeader />
    <section className={styles.card} aria-labelledby="profile-title">
      <h1 id="profile-title">{t.title}</h1>
      <p>{t.intro}</p>
      {saved && !editing ? <>
        <p role="status" className={styles.saved}>{t.existing}</p>
        <div className={styles.actions}>
          <button type="button" onClick={() => { setDraft(saved); setEditing(true); setStatus(null); }}>{t.edit}</button>
          <button type="button" onClick={remove}>{t.remove}</button>
        </div>
      </> : <>
        <label htmlFor="health-note">{t.label}</label>
        <textarea id="health-note" rows={3} maxLength={healthNoteLimit} value={draft}
          onChange={(event) => { setDraft(event.target.value); setStatus(null); }} autoComplete="off" spellCheck={false} />
        <label className={styles.consent}>
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          {t.consent}
        </label>
        <div className={styles.actions}>
          <button type="button" className={styles.save} disabled={!consent || !draft.trim()} onClick={save}>{t.save}</button>
          {editing && <button type="button" onClick={reset}>{t.cancel}</button>}
        </div>
      </>}
      {status && <p role="status">{t[status]}</p>}
      <Link className={styles.back} href="/">{saved ? t.home : t.skip}</Link>
    </section>
  </main>;
}
