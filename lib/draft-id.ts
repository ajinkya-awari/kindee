export function createDraftId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

  // Plain HTTP on a local network exposes getRandomValues but not randomUUID.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
