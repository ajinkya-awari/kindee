export const localProfileKey = "kindee.health-note.v1";
export const healthNoteLimit = 240;

export function readLocalProfile(storage: Pick<Storage, "getItem">): string {
  const value = storage.getItem(localProfileKey) ?? "";
  return value.length <= healthNoteLimit ? value : "";
}

export function saveLocalProfile(storage: Pick<Storage, "setItem">, draft: string, consent: boolean) {
  const note = draft.trim();
  if (!consent || !note || note.length > healthNoteLimit) return false;
  storage.setItem(localProfileKey, note);
  return true;
}

export function deleteLocalProfile(storage: Pick<Storage, "removeItem">) {
  storage.removeItem(localProfileKey);
}
