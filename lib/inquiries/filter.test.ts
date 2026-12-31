import { describe, expect, test } from "bun:test";
import { filterInquiries } from "./filter";
import { SEED_INQUIRIES } from "./seed";

const ids = (l: { id: string }[]) => l.map((i) => i.id);

describe("filterInquiries", () => {
  test("no filters returns all, newest first", () => {
    const r = filterInquiries([...SEED_INQUIRIES].reverse(), "", "all");
    expect(r).toHaveLength(8);
    expect(r[0].id).toBe("seed-1");
    expect(r[7].id).toBe("seed-8");
  });

  test("matches name, company, service case-insensitively", () => {
    expect(ids(filterInquiries(SEED_INQUIRIES, "AMELIA", "all"))).toEqual(["seed-1"]);
    expect(ids(filterInquiries(SEED_INQUIRIES, "northfield", "all"))).toEqual(["seed-2"]);
    expect(ids(filterInquiries(SEED_INQUIRIES, "seo", "all"))).toEqual(["seed-4"]);
  });

  test("does not match email", () => {
    expect(filterInquiries(SEED_INQUIRIES, "brightwave.example", "all")).toHaveLength(0);
  });

  test("status alone and combined with search", () => {
    expect(filterInquiries(SEED_INQUIRIES, "", "new")).toHaveLength(3);
    expect(ids(filterInquiries(SEED_INQUIRIES, "website", "new"))).toEqual(["seed-1", "seed-8"]);
    expect(filterInquiries(SEED_INQUIRIES, "seo", "new")).toHaveLength(0);
  });

  test("does not mutate input", () => {
    const copy = [...SEED_INQUIRIES].reverse();
    const before = ids(copy);
    filterInquiries(copy, "", "all");
    expect(ids(copy)).toEqual(before);
  });
});
