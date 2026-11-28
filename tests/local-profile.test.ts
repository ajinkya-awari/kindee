import { expect, test } from "vitest";
import { deleteLocalProfile, healthNoteLimit, readLocalProfile, saveLocalProfile } from "../lib/local-profile";

function deviceStorage() {
  const records = new Map<string, string>([["kindee.diary.v1", "existing diary"]]);
  return {
    records,
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => { records.set(key, value); },
    removeItem: (key: string) => { records.delete(key); },
  };
}

test("visiting or declining local storage permission leaves the profile empty", () => {
  const storage = deviceStorage();
  expect(readLocalProfile(storage)).toBe("");
  expect(saveLocalProfile(storage, "personal note", false)).toBe(false);
  expect(storage.records.size).toBe(1);
});

test("a local note can be saved, edited and deleted independently of the diary", () => {
  const storage = deviceStorage();
  expect(saveLocalProfile(storage, "  บันทึกส่วนตัว  ", true)).toBe(true);
  expect(readLocalProfile(storage)).toBe("บันทึกส่วนตัว");
  expect(saveLocalProfile(storage, "Updated note", true)).toBe(true);
  expect(readLocalProfile(storage)).toBe("Updated note");
  deleteLocalProfile(storage);
  expect(readLocalProfile(storage)).toBe("");
  expect([...storage.records]).toEqual([["kindee.diary.v1", "existing diary"]]);
});

test("invalid or oversized input leaves an existing note intact", () => {
  const storage = deviceStorage();
  saveLocalProfile(storage, "original", true);
  for (const note of [" ", "a".repeat(healthNoteLimit + 1)]) {
    expect(saveLocalProfile(storage, note, true)).toBe(false);
  }
  expect(readLocalProfile(storage)).toBe("original");
  expect(readLocalProfile({ getItem: () => "x".repeat(healthNoteLimit + 1) })).toBe("");
});
