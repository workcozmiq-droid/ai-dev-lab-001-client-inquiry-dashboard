import type { Inquiry, InquiryStatus } from "./types";

export type StatusFilter = InquiryStatus | "all";

/** Search matches name, company and service; newest received first. */
export function filterInquiries(
  list: Inquiry[],
  query: string,
  status: StatusFilter,
): Inquiry[] {
  const q = query.trim().toLowerCase();
  return list
    .filter((i) => status === "all" || i.status === status)
    .filter(
      (i) =>
        !q ||
        [i.name, i.company, i.service].some((f) => f.toLowerCase().includes(q)),
    )
    .sort((a, b) => b.receivedDate.localeCompare(a.receivedDate));
}
