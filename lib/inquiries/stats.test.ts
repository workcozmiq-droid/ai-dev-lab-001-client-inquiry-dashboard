import { expect, test } from "bun:test";
import { SEED_INQUIRIES } from "./seed";
import { computeStats } from "./stats";

test("computeStats on seed", () => {
  expect(computeStats(SEED_INQUIRIES)).toEqual({ total: 8, new: 3, inProgress: 2, converted: 2 });
});

test("computeStats on empty", () => {
  expect(computeStats([])).toEqual({ total: 0, new: 0, inProgress: 0, converted: 0 });
});
