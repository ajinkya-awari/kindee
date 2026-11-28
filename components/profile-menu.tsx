import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { bangkokDate } from "../lib/diary";
import {
  allergyOptions, conditionOptions, createProfile, dietaryOptions, listProfiles, profileEvent, readProfile, saveProfile,
  switchProfile, toggleCondition, toggleOption, useProfile, vaultIndexKey, type Condition, type Profile,
} from "../lib/profiles";
import type { dictionary } from "../lib/i18n";
import { refreshStage } from "./demo-stage";
import { useLanguage } from "./language";

type Labels = (typeof dictionary)["en"];
const conditionLabel = { diabetes: "conditionDiabetes", hypertension: "conditionHypertension", high_cholesterol: "conditionCholesterol" } as const;
const dietLabel = { vegetarian: "dietVegetarian", no_pork: "dietNoPork", no_beef: "dietNoBeef", halal: "dietHalal" } as const;
const allergyLabel = {
  peanuts: "allergyPeanuts", shellfish: "allergyShellfish", milk: "allergyMilk", egg: "allergyEgg", gluten: "allergyGluten", soy: "allergySoy",
} as const;

function subscribeIndex(listener: () => void) {
  window.addEventListener(profileEvent, listener);
  window.addEventListener("storage", listener);
  return () => { window.removeEventListener(profileEvent, listener); window.removeEventListener("storage", listener); };
}
function rawIndex() {
  try { return localStorage.getItem(vaultIndexKey) ?? ""; } catch { return ""; }
}

type Draft = Omit<Profile, "id" | "demo">;
const emptyDraft: Draft = { name: "", conditions: [], dietaryPreferences: [], allergies: [] };

function ProfileDialog({ initial, onSave, onClose }: { initial: Draft; onSave: (draft: Draft) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { labels } = useLanguage();
  const [draft, setDraft] = useState<Draft>(initial);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (draft.name.trim()) onSave({ ...draft, name: draft.name.trim() });
  }
  function box(label: string, checked: boolean, change: (checked: boolean) => void) {
    return <label key={label}><input type="checkbox" checked={checked} onChange={(event) => change(event.target.checked)} /> {label}</label>;
  }
  function group(legend: string, options: readonly string[], names: Record<string, keyof Labels>, field: "dietaryPreferences" | "allergies") {
    const values = draft[field];
    return <fieldset><legend>{legend}</legend>
      {box(labels.optionNone, values.length === 0, (checked) => setDraft({ ...draft, [field]: toggleOption(values, "none", checked) }))}
      {options.map((option) => box(labels[names[option]], values.includes(option),
        (checked) => setDraft({ ...draft, [field]: toggleOption(values, option, checked) })))}
    </fieldset>;
  }
  const number = (value: string) => value === "" || Number(value) < 0 ? undefined : Number(value);
  return <dialog ref={ref} className="profile-dialog" aria-labelledby="profile-heading" onCancel={onClose}>
    <button type="button" className="close" onClick={onClose}>{labels.close}</button>
    <h2 id="profile-heading">{labels.profile}</h2>
    <form onSubmit={submit}>
      <label>{labels.profileName}<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
      <label>{labels.profileAge}<input type="number" min={0} max={120} inputMode="numeric" value={draft.age ?? ""}
        onChange={(event) => setDraft({ ...draft, age: number(event.target.value) })} /></label>
      <fieldset><legend>{labels.profileConditions}</legend>
        {box(labels.conditionNone, draft.conditions.length === 0, (checked) => setDraft({ ...draft, conditions: toggleCondition(draft.conditions, "none", checked) }))}
        {conditionOptions.map((condition: Condition) => box(labels[conditionLabel[condition]], draft.conditions.includes(condition),
          (checked) => setDraft({ ...draft, conditions: toggleCondition(draft.conditions, condition, checked) })))}
      </fieldset>
      {group(labels.profileDiet, dietaryOptions, dietLabel, "dietaryPreferences")}
      {group(labels.profileAllergies, allergyOptions, allergyLabel, "allergies")}
      <label>{labels.profileBudget}<input type="number" min={0} inputMode="numeric" value={draft.dailyBudgetThb ?? ""}
        onChange={(event) => setDraft({ ...draft, dailyBudgetThb: number(event.target.value) })} /></label>
      <small>{labels.profileStoredOnly}</small>
      <div className="profile-actions"><button type="submit">{labels.profileSave}</button>
        <button type="button" onClick={onClose}>{labels.profileCancel}</button></div>
    </form>
  </dialog>;
}

export function ProfileMenu() {
  const { labels } = useLanguage();
  const profile = useProfile();
  const index = useSyncExternalStore(subscribeIndex, rawIndex, () => "");
  const [form, setForm] = useState<"create" | "manage">();
  const [failed, setFailed] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  // Derived from the subscribed snapshot so the server and first client render agree.
  const profiles = listProfiles({ getItem: () => index || null });
  const currentId = profile?.id ?? "demo-new";

  function run(action: () => void) {
    menu.current?.removeAttribute("open");
    try { action(); setFailed(false); refreshStage(); } catch { setFailed(true); }
  }
  function name(id: string, fallback: string) {
    return id === "demo-new" ? labels.profileNew : id === "demo-diabetes" ? labels.profileDiabetes : fallback;
  }
  function save(draft: Draft) {
    setForm(undefined);
    if (form === "create") run(() => createProfile(localStorage, draft));
    else run(() => {
      const current = readProfile(localStorage) ?? { id: "demo-new", demo: "new" as const, ...emptyDraft };
      saveProfile(localStorage, { ...current, ...draft });
    });
  }
  return <>
    <details className="profile-menu" ref={menu}>
      <summary>{labels.profile}</summary>
      <ul>
        {profiles.map((item) => <li key={item.id}>
          <button type="button" aria-pressed={item.id === currentId}
            onClick={() => run(() => switchProfile(localStorage, item.id, bangkokDate()))}>{name(item.id, item.name)}</button>
        </li>)}
        <li><button type="button" onClick={() => { menu.current?.removeAttribute("open"); setForm("create"); }}>{labels.profileCreate}</button></li>
        <li><button type="button" onClick={() => { menu.current?.removeAttribute("open"); setForm("manage"); }}>{labels.profileManage}</button></li>
      </ul>
    </details>
    {failed && <span role="alert" className="profile-error">{labels.profileSwitchFailed}</span>}
    {form && <ProfileDialog key={form} onClose={() => setForm(undefined)} onSave={save}
      initial={form === "manage" && profile ? { ...emptyDraft, ...profile } : emptyDraft} />}
  </>;
}
