import { afterEach, describe, expect, test } from "bun:test";
import { SEED_INQUIRIES } from "./seed";
import { BACKUP_KEY, loadInquiries, saveInquiries, STORAGE_KEY } from "./storage";

type Store = Partial<Pick<Storage, "getItem" | "setItem">>;

function stub(impl: Store) {
  (globalThis as unknown as { localStorage: Store }).localStorage = impl;
}

function memory(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(STORAGE_KEY, initial);
  stub({
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  });
  return data;
}

afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

describe("loadInquiries", () => {
  test("seeds and persists when key absent", () => {
    const data = memory();
    const r = loadInquiries();
    expect(r.inquiries).toEqual(SEED_INQUIRIES);
    expect(r.error).toBeUndefined();
    expect(JSON.parse(data.get(STORAGE_KEY)!)).toHaveLength(8);
  });

  test("respects stored empty array", () => {
    memory("[]");
    expect(loadInquiries()).toEqual({ inquiries: [] });
  });

  test("corrupt JSON -> seed + corrupt, not overwritten", () => {
    const data = memory("{oops");
    const r = loadInquiries();
    expect(r.error).toBe("corrupt");
    expect(r.inquiries).toEqual(SEED_INQUIRIES);
    expect(data.get(STORAGE_KEY)).toBe("{oops");
  });

  test("wrong shape (not array) -> corrupt", () => {
    memory('{"a":1}');
    expect(loadInquiries().error).toBe("corrupt");
  });

  test("drops invalid items, keeps valid", () => {
    memory(JSON.stringify([SEED_INQUIRIES[0], { id: "x" }, { ...SEED_INQUIRIES[1], status: "bogus" }]));
    const r = loadInquiries();
    expect(r.inquiries).toEqual([SEED_INQUIRIES[0]]);
    expect(r.error).toBe("invalid");
    expect(r.invalidCount).toBe(2);
  });

  test("getItem throws -> unavailable + seed", () => {
    stub({ getItem: () => { throw new Error("blocked"); }, setItem: () => {} });
    expect(loadInquiries()).toEqual({ inquiries: SEED_INQUIRIES, error: "unavailable" });
  });

  test("setItem throws on first seed -> save-failed + seed", () => {
    stub({ getItem: () => null, setItem: () => { throw new Error("quota"); } });
    expect(loadInquiries()).toEqual({ inquiries: SEED_INQUIRIES, error: "save-failed" });
  });
});

describe("saveInquiries", () => {
  test("returns true on success, false on quota error", () => {
    memory();
    expect(saveInquiries(SEED_INQUIRIES)).toBeNull();
    stub({ getItem: () => null, setItem: () => { throw new Error("quota"); } });
    expect(saveInquiries(SEED_INQUIRIES)).toBe("save-failed");
  });
});

describe("backup before overwrite", () => {
  const bad = JSON.stringify([SEED_INQUIRIES[0], null, { id: "old" }]);

  test.each([
    ["invalid records", bad],
    ["corrupt JSON", "{oops"],
    ["non-array", '{"a":1}'],
  ])("%s: original is backed up, then overwritten", (_, raw) => {
    const data = memory(raw);
    expect(saveInquiries(SEED_INQUIRIES)).toBeNull();
    expect(data.get(BACKUP_KEY)).toBe(raw);
    expect(JSON.parse(data.get(STORAGE_KEY)!)).toHaveLength(8);
  });

  test("valid data is not backed up", () => {
    const data = memory(JSON.stringify(SEED_INQUIRIES));
    saveInquiries([]);
    expect(data.has(BACKUP_KEY)).toBe(false);
  });

  test("an earlier backup is never replaced", () => {
    const data = memory(bad);
    data.set(BACKUP_KEY, "first");
    saveInquiries([]);
    data.set(STORAGE_KEY, "{again");
    saveInquiries([]);
    expect(data.get(BACKUP_KEY)).toBe("first");
    expect(data.get(`${BACKUP_KEY}.2`)).toBe(bad);
    expect(data.get(`${BACKUP_KEY}.3`)).toBe("{again");
  });

  test("backup write fails -> original left untouched", () => {
    const data = new Map([[STORAGE_KEY, bad]]);
    stub({
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => {
        if (k !== STORAGE_KEY) throw new Error("quota");
        data.set(k, v);
      },
    });
    expect(saveInquiries(SEED_INQUIRIES)).toBe("backup-failed");
    expect(data.get(STORAGE_KEY)).toBe(bad);
  });

  test("unreadable storage -> no overwrite", () => {
    let writes = 0;
    stub({ getItem: () => { throw new Error("blocked"); }, setItem: () => void writes++ });
    expect(saveInquiries(SEED_INQUIRIES)).toBe("backup-failed");
    expect(writes).toBe(0);
  });
});
