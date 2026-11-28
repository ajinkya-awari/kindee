"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { bangkokDate } from "../lib/diary";
import type { DiaryEntry } from "../lib/types";
import {
  configureWater, gardenSummary, logDisplayedWater, milestones, readGarden, readWater,
  shareCardModel, toggleDecoration, waterGoalProgress, wellnessEvent, type GardenState, type ShareFormat,
} from "../lib/pratik-wellness";
import { useLanguage } from "./language";
import { GardenScene, HeartIcon, ShareGraphic } from "./pratik-garden-art";
import styles from "./pratik-wellness.module.css";

const copy = {
  en: {
    water: "Water log", glass: "glass", glasses: "glasses", ml: "ml", add: "Add one glass", undo: "Undo last glass",
    settings: "Water settings", size: "Glass size (ml)", goal: "Personal goal (ml, optional)", save: "Save settings",
    saved: "Settings saved.", saveError: "Couldn’t save on this device. Please try again.",
    garden: "My Floating Garden", heart: "Daily engagement heart", weekly: "Weekly lotus", complete: "Completed", remaining: "Remaining",
    meal: "Confirm a meal", nutrition: "Review the nutrition breakdown", swap: "Explore a swap preview",
    progress: "completed hearts this week", next: "Next milestone", hearts: "hearts", all: "All garden rewards unlocked",
    lotus: "First lotus", crown: "Elephant crown", boat: "Floating Market boat", bloom: "Full lotus bloom", rewards: "Garden decorations",
    show: "Show in garden", hide: "Hide from garden", locked: "Locked", dayLabel: "Activities today",
    create: "Create share card", format: "Image format", story: "Instagram Story · 9:16", feed: "Instagram feed · 4:5",
    includeBouquet: "Thai bouquet and score status", includeScore: "Include my provisional Sodium & Sugar Score", download: "Download PNG", share: "Share image", link: "Copy KinDee link",
    copied: "KinDee link copied.", preparing: "Preparing PNG…", pngError: "Couldn’t create the image.", retry: "Try again",
    shareError: "Sharing is unavailable. Download the PNG to share it.", linkError: "Open the KinDee link to copy its address.",
  },
  th: {
    water: "บันทึกน้ำดื่ม", glass: "แก้ว", glasses: "แก้ว", ml: "มล.", add: "เพิ่มน้ำหนึ่งแก้ว", undo: "ลบแก้วล่าสุด",
    settings: "ตั้งค่าน้ำดื่ม", size: "ขนาดแก้ว (มล.)", goal: "เป้าหมายส่วนตัว (มล. ไม่จำเป็น)", save: "บันทึกการตั้งค่า",
    saved: "บันทึกการตั้งค่าแล้ว", saveError: "บันทึกบนอุปกรณ์นี้ไม่สำเร็จ โปรดลองอีกครั้ง",
    garden: "สวนลอยน้ำของฉัน", heart: "หัวใจกิจกรรมวันนี้", weekly: "ดอกบัวประจำสัปดาห์", complete: "เสร็จแล้ว", remaining: "ยังเหลือ",
    meal: "ยืนยันมื้ออาหาร", nutrition: "ดูรายละเอียดสารอาหาร", swap: "ดูตัวอย่างเมนูทดแทน",
    progress: "หัวใจที่สะสมได้ในสัปดาห์นี้", next: "รางวัลถัดไป", hearts: "หัวใจ", all: "ปลดล็อกรางวัลสวนครบแล้ว",
    lotus: "ดอกบัวแรก", crown: "มงกุฎช้างน้อย", boat: "เรือตลาดน้ำ", bloom: "ดอกบัวบานเต็มที่", rewards: "ของตกแต่งสวน",
    show: "แสดงในสวน", hide: "ซ่อนจากสวน", locked: "ยังล็อก", dayLabel: "กิจกรรมวันนี้",
    create: "สร้างการ์ดแชร์", format: "ขนาดรูปภาพ", story: "Instagram สตอรี่ · 9:16", feed: "Instagram โพสต์ · 4:5",
    includeBouquet: "ช่อดอกไม้ไทยและสถานะคะแนน", includeScore: "แสดงคะแนนโซเดียมและน้ำตาลเบื้องต้นของฉัน", download: "ดาวน์โหลด PNG", share: "แชร์รูปภาพ", link: "คัดลอกลิงก์กินดี",
    copied: "คัดลอกลิงก์กินดีแล้ว", preparing: "กำลังเตรียม PNG…", pngError: "สร้างรูปภาพไม่สำเร็จ", retry: "ลองอีกครั้ง",
    shareError: "แชร์ไม่ได้ ดาวน์โหลด PNG แล้วแชร์ในแอปที่ต้องการ", linkError: "เปิดลิงก์กินดีเพื่อคัดลอกที่อยู่",
  },
} as const;

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(wellnessEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(wellnessEvent, listener);
  };
}

// A serialized snapshot is stable between renders, including prerender and hydration.
function useLocalData<T>(read: (store: Storage) => T, initial: T): T {
  const fallback = JSON.stringify(initial);
  const value = useSyncExternalStore(subscribe, () => {
    try { return JSON.stringify(read(window.localStorage)); }
    catch { return fallback; }
  }, () => fallback);
  return JSON.parse(value) as T;
}

function useLocalWrite() {
  const [status, setStatus] = useState<"saved" | "saveError" | null>(null);
  function write(update: (storage: Storage) => void, announce = false) {
    try {
      update(window.localStorage);
      window.dispatchEvent(new Event(wellnessEvent));
      setStatus(announce ? "saved" : null);
    } catch { setStatus("saveError"); }
  }
  return { status, write };
}

function WaterGlass({ fraction }: { fraction: number }) {
  const clip = useId();
  return <svg width="64" height="72" viewBox="0 0 80 90" aria-hidden="true">
    <defs><clipPath id={clip}><path d="M14 10h52l-8 69H23Z" /></clipPath></defs>
    <path d="M14 10h52l-8 69H23Z" fill="#e7f4ef" />
    <g clipPath={`url(#${clip})`}><path d="M11 10q15-6 29 0t29 0v75H11Z" transform={`translate(0 ${73 * (1 - fraction)})`} fill="#78bdbd" /></g>
    <path d="M14 10h52l-8 69H23Z" fill="none" stroke="#326969" strokeWidth="2.7" strokeLinejoin="round" />
    <path d="m21 18 4 33" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </svg>;
}

export function HydrationCard({ day, live = false }: { day: string; live?: boolean }) {
  const { language } = useLanguage();
  const t = copy[language];
  const currentDay = bangkokDate();
  const water = useLocalData((storage) => readWater(storage, live ? bangkokDate() : day), { count: 0, volume: 0, size: 250, goal: null });
  const { status, write } = useLocalWrite();
  const editable = live || day === currentDay;
  const format = new Intl.NumberFormat(language === "th" ? "th-TH" : "en-GB");
  const progress = waterGoalProgress(water.volume, water.goal);
  const fraction = progress?.fraction ?? water.count / (water.count + 1);
  const comparison = progress && water.goal ? `${format.format(water.volume)} ${t.ml} / ${format.format(water.goal)} ${t.ml} · ${format.format(progress.percent)}%` : "";
  return <section className={styles.card} aria-label={t.water}>
    <h2>{t.water}</h2>
    <div className={styles.waterLine}><WaterGlass fraction={fraction} />
      <div aria-live="polite"><strong className={styles.metric}>{format.format(water.volume)} <small>{t.ml}</small></strong>
        <p>{format.format(water.count)} {water.count === 1 ? t.glass : t.glasses}</p></div>
      {editable && <div className={styles.waterButtons}>
        <button type="button" disabled={!water.count} aria-label={t.undo} title={t.undo} onClick={() => write((s) => logDisplayedWater(s, day, -1, live))}>−</button>
        <button className={styles.add} type="button" aria-label={t.add} title={t.add} onClick={() => write((s) => logDisplayedWater(s, day, 1, live))}>+</button>
      </div>}
    </div>
    {editable && progress && water.goal && <div className={styles.goal}>
      <div className={styles.progress} role="progressbar" aria-label={t.goal} aria-valuemin={0} aria-valuemax={water.goal} aria-valuenow={progress.now} aria-valuetext={comparison}>
        <span style={{ transform: `scaleX(${progress.fraction})` }} />
      </div><small>{comparison}</small>
    </div>}
    {editable && <details className={styles.settings}><summary>{t.settings}</summary>
      <form className={styles.waterForm} key={`${water.size}-${water.goal}`} onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const goal = fields.get("goal");
        write((s) => configureWater(s, Number(fields.get("size")), goal ? Number(goal) : null), true);
      }}>
        <label>{t.size}<input type="number" name="size" min="1" step="1" required defaultValue={water.size} /></label>
        <label>{t.goal}<input type="number" name="goal" min="1" step="1" defaultValue={water.goal ?? ""} /></label>
        <button type="submit">{t.save}</button>
      </form>
    </details>}
    {status && <small role="status">{t[status]}</small>}
  </section>;
}

const emptyGarden: GardenState = { days: {}, hidden: [] };
const activityKeys = ["meal", "nutrition", "swap"] as const;

export function GardenCards({ entries, day, reviewedToday = false, compact = false }: {
  entries: DiaryEntry[]; day: string; reviewedToday?: boolean; compact?: boolean;
}) {
  const { language } = useLanguage();
  const t = copy[language];
  const state = useLocalData(readGarden, emptyGarden);
  const { status, write } = useLocalWrite();
  const garden = gardenSummary(entries, day, state, reviewedToday);
  const enabled = garden.earned.filter((id) => !state.hidden.includes(id));
  const next = milestones.find(({ id }) => !garden.earned.includes(id));
  const count = Object.values(garden.today).filter(Boolean).length;
  const weekday = new Intl.DateTimeFormat(language === "th" ? "th-TH" : "en-GB", { weekday: "short", timeZone: "UTC" });
  return <section className={`${styles.card} ${styles.garden}`} aria-label={t.garden}>
    <h2>{t.garden}</h2>
    <div className={styles.landscape}><GardenScene enabled={enabled} /></div>
    <div className={styles.hearts}>
      <div><strong>{compact ? t.dayLabel : t.heart}</strong><p><HeartIcon count={count} /> {count}/3</p></div>
      <div><strong>{t.weekly}</strong><p>{garden.weekHearts}/7 <span>{t.progress}</span></p></div>
    </div>
    {!compact && <>
      <ul className={styles.checklist}>{activityKeys.map((key) => <li key={key}><span>{t[key]}</span><small data-done={garden.today[key]}>{garden.today[key] ? `✓ ${t.complete}` : t.remaining}</small></li>)}</ul>
      <ol className={styles.week}>{garden.week.map((item) => {
        const name = weekday.format(new Date(`${item.day}T00:00:00Z`));
        return <li key={item.day} aria-label={`${name} · ${item.count}/3`} data-current={item.day === day}><span>{name}</span><HeartIcon count={item.count} /></li>;
      })}</ol>
      <p className={styles.milestone}>{next ? `${t.next} · ${t[next.id]} · ${next.hearts} ${t.hearts}` : t.all}</p>
      <details className={styles.settings}><summary>{t.rewards}</summary>
        <ul className={styles.checklist}>{milestones.map(({ id, hearts }) => <li key={id}>
          <span>{t[id]} <small>· {hearts} {t.hearts}</small></span>
          {garden.earned.includes(id) ? <button type="button" aria-pressed={enabled.includes(id)} onClick={() => write((s) => toggleDecoration(s, id))}>{enabled.includes(id) ? t.hide : t.show}</button> : <small>{t.locked}</small>}
        </li>)}</ul>
      </details>
      {status && <small role="status">{t[status]}</small>}
    </>}
  </section>;
}

async function renderPng(svg: SVGSVGElement) {
  await document.fonts?.ready;
  const source = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = reject;
      image.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = svg.width.baseVal.value;
    canvas.height = svg.height.baseVal.value;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png"));
  } finally { URL.revokeObjectURL(url); }
}

function ShareEditor({ score, day }: { score: number | null; day: string }) {
  const { language } = useLanguage();
  const t = copy[language];
  const [format, setFormat] = useState<ShareFormat>("story");
  const [includeScore, setIncludeScore] = useState(false);
  const [includeBouquet, setIncludeBouquet] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState<"copied" | "shareError" | "linkError" | null>(null);
  const [failed, setFailed] = useState("");
  const [prepared, setPrepared] = useState<{ key: string; url: string; file: File } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const card = shareCardModel(score, day, format, includeScore, includeBouquet);
  const key = [day, card.score, includeBouquet, card.bouquet?.value, language, format, attempt].join("|");
  useEffect(() => {
    if (!svg.current) return;
    let active = true;
    let url: string | undefined;
    renderPng(svg.current).then((blob) => {
      if (!active) return;
      const file = new File([blob], `kindee-${day}-${format}.png`, { type: "image/png" });
      url = URL.createObjectURL(blob);
      setPrepared({ key, url, file });
    }).catch(() => { if (active) setFailed(key); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [key, day, format]);
  const asset = prepared?.key === key ? prepared : null;
  const native = asset && typeof navigator !== "undefined" && typeof navigator.share === "function" && navigator.canShare?.({ files: [asset.file] });
  return <div className={styles.shareEditor}>
    <div className={styles.shareControls}>
      <label>{t.format}<select value={format} onChange={(event) => setFormat(event.target.value as ShareFormat)}><option value="story">{t.story}</option><option value="feed">{t.feed}</option></select></label>
      <label className={styles.checkbox}><input type="checkbox" checked={includeBouquet} onChange={(event) => setIncludeBouquet(event.target.checked)} />{t.includeBouquet}</label>
      {score !== null && <label className={styles.checkbox}><input type="checkbox" checked={includeScore} onChange={(event) => setIncludeScore(event.target.checked)} />{t.includeScore}</label>}
    </div>
    <div className={styles.sharePreview}><ShareGraphic svgRef={svg} card={card} language={language} /></div>
    <div className={styles.shareActions}>
      {asset ? <a download={asset.file.name} href={asset.url}>{t.download}</a> : failed === key ? <button type="button" onClick={() => setAttempt((n) => n + 1)}>{t.retry}</button> : null}
      {native && asset && <button type="button" onClick={async () => {
        try { await navigator.share({ files: [asset.file] }); }
        catch (error) { if (!(error instanceof Error && error.name === "AbortError")) setNotice("shareError"); }
      }}>{t.share}</button>}
      <button type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(card.url); setNotice("copied"); }
        catch { setNotice("linkError"); }
      }}>{t.link}</button>
    </div>
    <small role="status">{failed === key ? t.pngError : !asset ? t.preparing : notice ? t[notice] : ""} {notice === "linkError" && <a href={card.url}>{card.url}</a>}</small>
  </div>;
}

export function ShareScore({ score, day }: { score: number | null; day: string }) {
  const { language } = useLanguage();
  const t = copy[language];
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return <div className={styles.share}>
    <button className={styles.shareTrigger} type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M5 12v7q0 2 2 2h10q2 0 2-2v-7" /></svg>{t.create}
    </button>
    <div id={panelId}>{open && <ShareEditor score={score} day={day || bangkokDate()} />}</div>
  </div>;
}
