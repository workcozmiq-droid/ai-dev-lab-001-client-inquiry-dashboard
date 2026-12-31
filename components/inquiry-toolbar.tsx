import type { StatusFilter } from "@/lib/inquiries/filter";
import { STATUSES, STATUS_LABELS } from "@/lib/inquiries/types";

const control =
  "h-10 rounded-lg border border-line-strong bg-surface text-sm text-ink placeholder:text-ink-muted";

interface Props {
  query: string;
  status: StatusFilter;
  onQuery: (v: string) => void;
  onStatus: (v: StatusFilter) => void;
  onAdd: () => void;
}

export function InquiryToolbar({ query, status, onQuery, onStatus, onAdd }: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
        >
          <circle cx="9" cy="9" r="5.5" />
          <path d="m13.5 13.5 3.5 3.5" />
        </svg>
        <input
          type="search"
          aria-label="Search by name, company or service"
          placeholder="Search name, company, service…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          className={`${control} w-full pl-9 pr-3`}
        />
      </div>
      <select
        aria-label="Filter by status"
        value={status}
        onChange={(e) => onStatus(e.target.value as StatusFilter)}
        className={`${control} px-3 sm:w-44`}
      >
        <option value="all">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink shadow-xs transition-opacity hover:opacity-90"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4">
          <path d="M10 4v12M4 10h12" />
        </svg>
        Add inquiry
      </button>
    </div>
  );
}
