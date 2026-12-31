export const STATUSES = ["new", "in_progress", "converted", "closed"] as const;
export type InquiryStatus = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  in_progress: "In progress",
  converted: "Converted",
  closed: "Closed",
};

export interface Inquiry {
  id: string;
  name: string;
  company: string;
  email: string;
  service: string;
  /** YYYY-MM-DD */
  receivedDate: string;
  status: InquiryStatus;
}

export type InquiryInput = Pick<
  Inquiry,
  "name" | "company" | "email" | "service" | "receivedDate"
>;

export type StorageError =
  | "unavailable"
  | "corrupt"
  | "invalid"
  | "backup-failed"
  | "save-failed";
