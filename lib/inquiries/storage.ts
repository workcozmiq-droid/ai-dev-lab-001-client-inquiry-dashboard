import { SEED_INQUIRIES } from "./seed";
import { STATUSES, type Inquiry, type StorageError } from "./types";
import { isValidDate } from "./validate";

export const STORAGE_KEY = "cz.inquiries.v1";
export const BACKUP_KEY = `${STORAGE_KEY}.backup`;

function isInquiry(x: unknown): x is Inquiry {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  const str = (k: string) => typeof o[k] === "string" && (o[k] as string).length > 0;
  return (
    str("id") &&
    str("name") &&
    str("company") &&
    str("email") &&
    str("service") &&
    typeof o.receivedDate === "string" &&
    isValidDate(o.receivedDate) &&
    typeof o.status === "string" &&
    (STATUSES as readonly string[]).includes(o.status)
  );
}

/** Returns null when the stored value is unreadable as a whole. */
function parse(raw: string): { inquiries: Inquiry[]; invalidCount: number } | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    const inquiries = data.filter(isInquiry);
    return { inquiries, invalidCount: data.length - inquiries.length };
  } catch {
    return null;
  }
}

/** Copies `raw` to the first free backup key; never replaces an earlier, different backup. */
function backUp(raw: string) {
  let key = BACKUP_KEY;
  let existing = localStorage.getItem(key);
  for (let n = 2; existing !== null && existing !== raw; n++) {
    key = `${BACKUP_KEY}.${n}`;
    existing = localStorage.getItem(key);
  }
  if (existing === null) localStorage.setItem(key, raw);
}

/**
 * Writes the list, first backing up any stored data that would otherwise be lost.
 * Returns null on success. If the backup cannot be made, nothing is overwritten.
 */
export function saveInquiries(list: Inquiry[]): "backup-failed" | "save-failed" | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const stored = parse(raw);
      if (!stored || stored.invalidCount > 0) backUp(raw);
    }
  } catch {
    return "backup-failed";
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return null;
  } catch {
    return "save-failed";
  }
}

/** Client-only. Never throws; falls back to seed data in memory on any failure. */
export function loadInquiries(): {
  inquiries: Inquiry[];
  error?: StorageError;
  invalidCount?: number;
} {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { inquiries: SEED_INQUIRIES, error: "unavailable" };
  }

  if (raw === null) {
    // First visit: seed once. A write failure is reported but not fatal.
    const error = saveInquiries(SEED_INQUIRIES);
    return error ? { inquiries: SEED_INQUIRIES, error } : { inquiries: SEED_INQUIRIES };
  }

  const stored = parse(raw);
  if (!stored) return { inquiries: SEED_INQUIRIES, error: "corrupt" };
  const { inquiries, invalidCount } = stored;
  return invalidCount ? { inquiries, error: "invalid", invalidCount } : { inquiries };
}
