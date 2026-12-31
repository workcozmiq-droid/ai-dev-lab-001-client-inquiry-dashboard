"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { InquiryInput } from "@/lib/inquiries/types";
import {
  firstInvalidField,
  summarizeErrors,
  validateInquiry,
  type InquiryErrors,
} from "@/lib/inquiries/validate";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: InquiryInput) => void;
}

const FIELDS: {
  key: keyof InquiryInput;
  label: string;
  type: string;
  required: boolean;
  autoComplete: string;
  wide?: boolean;
}[] = [
  { key: "name", label: "Client name", type: "text", required: true, autoComplete: "off" },
  { key: "company", label: "Company", type: "text", required: true, autoComplete: "off" },
  { key: "email", label: "Email", type: "email", required: true, autoComplete: "off", wide: true },
  { key: "service", label: "Service", type: "text", required: true, autoComplete: "off", wide: true },
  { key: "receivedDate", label: "Received date", type: "date", required: false, autoComplete: "off", wide: true },
];

const EMPTY: InquiryInput = { name: "", company: "", email: "", service: "", receivedDate: "" };

function today() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function InquiryForm({ open, onClose, onSubmit }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<InquiryInput>(EMPTY);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [announcement, setAnnouncement] = useState("");

  // Sync the native dialog with `open`; reset the form (and compute today's date) on open.
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setValues({ ...EMPTY, receivedDate: today() });
      setErrors({});
      setAnnouncement("");
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = validateInquiry(values);
    // Render errors before focusing, so the field is read with its message.
    flushSync(() => {
      setErrors(result.errors);
      setAnnouncement(summarizeErrors(result.errors));
    });
    const invalid = firstInvalidField(result.errors);
    if (invalid) {
      document.getElementById(`inquiry-${invalid}`)?.focus();
      return;
    }
    onSubmit({ ...result.value, receivedDate: result.value.receivedDate || today() });
    onClose();
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="inquiry-form-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl"
    >
      <form onSubmit={handleSubmit} noValidate>
        <p role="status" className="sr-only">{announcement}</p>
        <div className="border-b border-line px-6 py-5">
          <h2 id="inquiry-form-title" className="text-lg font-semibold tracking-tight">
            Add inquiry
          </h2>
          <p className="mt-0.5 text-sm text-ink-muted">
            Fields marked <span aria-hidden="true">*</span>
            <span className="sr-only">with an asterisk</span> are required.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-4 gap-y-5 px-6 py-5 sm:grid-cols-2">
          {FIELDS.map((f) => {
            const err = errors[f.key];
            const id = `inquiry-${f.key}`;
            return (
              <div key={f.key} className={`flex flex-col gap-1.5 ${f.wide ? "sm:col-span-2" : ""}`}>
                <label htmlFor={id} className="text-sm font-medium">
                  {f.label}
                  {f.required && <span aria-hidden="true" className="text-danger"> *</span>}
                </label>
                <input
                  id={id}
                  type={f.type}
                  value={values[f.key]}
                  required={f.required}
                  autoComplete={f.autoComplete}
                  aria-invalid={err ? true : undefined}
                  aria-describedby={err ? `${id}-error` : undefined}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, [f.key]: e.target.value }));
                    if (err) setErrors((x) => ({ ...x, [f.key]: undefined }));
                  }}
                  className="h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger"
                />
                {err && (
                  <p id={`${id}-error`} className="text-xs font-medium text-danger">
                    {err}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line bg-surface-muted px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-line-strong bg-surface px-4 text-sm font-medium hover:bg-surface-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-10 rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink hover:opacity-90"
          >
            Add inquiry
          </button>
        </div>
      </form>
    </dialog>
  );
}
