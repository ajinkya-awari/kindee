import { useEffect, useRef, useState, type ReactNode } from "react";
import { BrandHeader, useLanguage } from "./language";
import { Elephant, MarketBoat } from "./dashboard-art";
import { ProfileMenu } from "./profile-menu";

export const dashboardViews = ["home", "food", "health", "rewards"] as const;
export type DashboardView = (typeof dashboardViews)[number];

export function readDashboardView(): DashboardView {
  const view = window.location.hash.slice(1);
  return dashboardViews.find((value) => value === view) ?? "home";
}

export function subscribeDashboard(listener: () => void) {
  const onChange = () => { listener(); window.scrollTo(0, 0); };
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const appearanceKey = "kindee.appearance.v1";
export type AppearanceChoice = { mode: "classic" | "playful"; theme: "garden" | "market" };
export const classicGarden: AppearanceChoice = { mode: "classic", theme: "garden" };

export function storedAppearance(): AppearanceChoice {
  try {
    const saved = JSON.parse(localStorage.getItem(appearanceKey) ?? "null");
    return {
      mode: saved?.mode === "playful" ? "playful" : "classic",
      theme: saved?.theme === "market" ? "market" : "garden",
    };
  } catch {
    return classicGarden;
  }
}

function AppearanceDialog({ value, onSave, onClose }: {
  value: AppearanceChoice; onSave: (value: AppearanceChoice) => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { labels } = useLanguage();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  function choice(txt: string, active: boolean, pick: AppearanceChoice, art?: ReactNode) {
    return <button type="button" aria-pressed={active} onClick={() => onSave(pick)}>{art}{txt}</button>;
  }
  return <dialog ref={ref} className="appearance-dialog" aria-labelledby="appearance-heading" onCancel={onClose}>
    <button type="button" className="close" onClick={onClose}>{labels.close}</button><h2 id="appearance-heading">{labels.appearance}</h2>
    <fieldset><legend>{labels.interfaceMode}</legend>
      {choice(labels.classic, value.mode === "classic", { ...value, mode: "classic" })}
      {choice(labels.playful, value.mode === "playful", { ...value, mode: "playful" }, <Elephant />)}
    </fieldset>
    <fieldset><legend>{labels.theme}</legend>
      {choice(labels.garden, value.theme === "garden", { ...value, theme: "garden" })}
      {choice(labels.market, value.theme === "market", { ...value, theme: "market" }, <MarketBoat />)}
    </fieldset>
  </dialog>;
}

export function DashboardHeader({ view, appearance, onChange, identity }: {
  identity?: string; view: DashboardView; appearance: AppearanceChoice; onChange: (value: AppearanceChoice) => void;
}) {
  const [open, setOpen] = useState(false);
  const { labels } = useLanguage();
  return <>
    <BrandHeader identity={identity}><ProfileMenu /><button type="button" onClick={() => setOpen(true)}>{labels.appearance}</button></BrandHeader>
    <nav className="site-nav" aria-label={labels.screens}>
      {dashboardViews.map((name) => <a key={name} href={'#' + name} aria-current={view === name ? "page" : undefined}>{labels[name]}</a>)}
    </nav>
    {open && <AppearanceDialog value={appearance} onClose={() => setOpen(false)} onSave={(value) => {
      onChange(value);
      try { localStorage.setItem(appearanceKey, JSON.stringify(value)); } catch { /* Retain the choice for the session. */ }
    }} />}
  </>;
}
