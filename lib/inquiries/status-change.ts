import { STATUS_LABELS, type Inquiry, type InquiryStatus } from "./types";

export function withStatus(list: Inquiry[], id: string, status: InquiryStatus): Inquiry[] {
  return list.map((i) => (i.id === id ? { ...i, status } : i));
}

/**
 * When a status change drops a row from the filtered list, says what to announce
 * and which row should take focus. Returns null if the row stays visible.
 */
export function describeRemoval(
  before: Inquiry[],
  after: Inquiry[],
  id: string,
  status: InquiryStatus,
): { message: string; focusId: string | null } | null {
  const index = before.findIndex((i) => i.id === id);
  if (index < 0 || after.some((i) => i.id === id)) return null;
  const next = after[Math.min(index, after.length - 1)];
  const count = `${after.length} ${after.length === 1 ? "inquiry" : "inquiries"} shown`;
  return {
    message: `${before[index].name} marked ${STATUS_LABELS[status]} and removed from this filtered list. ${count}.`,
    focusId: next?.id ?? null,
  };
}
