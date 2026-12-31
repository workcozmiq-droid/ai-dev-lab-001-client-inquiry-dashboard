import type { Inquiry } from "./types";

export function computeStats(list: Inquiry[]) {
  const count = (s: Inquiry["status"]) => list.filter((i) => i.status === s).length;
  return {
    total: list.length,
    new: count("new"),
    inProgress: count("in_progress"),
    converted: count("converted"),
  };
}
