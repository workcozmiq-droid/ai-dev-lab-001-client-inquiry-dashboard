import type { InquiryInput } from "./types";

export type InquiryErrors = Partial<Record<keyof InquiryInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function checkText(label: string, value: string, errors: InquiryErrors, key: keyof InquiryInput) {
  if (!value) errors[key] = `${label} is required`;
  else if (value.length < 2) errors[key] = `${label} must be at least 2 characters`;
  else if (value.length > 80) errors[key] = `${label} must be 80 characters or fewer`;
}

/** Trims input and returns the cleaned values plus any field errors. */
export function validateInquiry(input: InquiryInput): {
  ok: boolean;
  errors: InquiryErrors;
  value: InquiryInput;
} {
  const value: InquiryInput = {
    name: input.name.trim(),
    company: input.company.trim(),
    email: input.email.trim(),
    service: input.service.trim(),
    receivedDate: input.receivedDate.trim(),
  };
  const errors: InquiryErrors = {};

  checkText("Client name", value.name, errors, "name");
  checkText("Company", value.company, errors, "company");
  checkText("Service", value.service, errors, "service");

  if (!value.email) errors.email = "Email is required";
  else if (!EMAIL_RE.test(value.email)) errors.email = "Enter a valid email address";

  if (value.receivedDate && !isValidDate(value.receivedDate)) {
    errors.receivedDate = "Enter a valid date";
  }

  return { ok: Object.keys(errors).length === 0, errors, value };
}

const FIELD_ORDER: (keyof InquiryInput)[] = ["name", "company", "email", "service", "receivedDate"];

/** First invalid field in on-screen order. */
export function firstInvalidField(errors: InquiryErrors) {
  return FIELD_ORDER.find((key) => errors[key]);
}

export function summarizeErrors(errors: InquiryErrors): string {
  const messages = FIELD_ORDER.flatMap((key) => errors[key] ?? []);
  if (!messages.length) return "";
  const count = messages.length === 1 ? "1 field needs" : `${messages.length} fields need`;
  return `${count} attention. ${messages.join(". ")}.`;
}
