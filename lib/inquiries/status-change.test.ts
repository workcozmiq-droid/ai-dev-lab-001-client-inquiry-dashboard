import { describe, expect, test } from "bun:test";
import { filterInquiries, type StatusFilter } from "./filter";
import { SEED_INQUIRIES } from "./seed";
import { describeRemoval, withStatus } from "./status-change";
import type { Inquiry, InquiryStatus } from "./types";

function change(list: Inquiry[], filter: StatusFilter, id: string, status: InquiryStatus) {
  const before = filterInquiries(list, "", filter);
  const after = filterInquiries(withStatus(list, id, status), "", filter);
  return describeRemoval(before, after, id, status);
}

describe("describeRemoval", () => {
  // "new" rows, newest first: seed-1, seed-6, seed-8
  test("focuses the row that takes its place", () => {
    const r = change(SEED_INQUIRIES, "new", "seed-1", "closed");
    expect(r?.focusId).toBe("seed-6");
    expect(r?.message).toBe(
      "Amelia Hart marked Closed and removed from this filtered list. 2 inquiries shown.",
    );
  });

  test("removing the last row focuses the previous one", () => {
    expect(change(SEED_INQUIRIES, "new", "seed-8", "closed")?.focusId).toBe("seed-6");
  });

  test("removing the only row has no row to focus", () => {
    const r = change([SEED_INQUIRIES[0]], "new", "seed-1", "converted");
    expect(r?.focusId).toBeNull();
    expect(r?.message).toContain("0 inquiries shown");
  });

  test("null while the row stays visible", () => {
    expect(change(SEED_INQUIRIES, "all", "seed-1", "closed")).toBeNull();
  });
});
