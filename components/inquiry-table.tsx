import { STATUSES, STATUS_LABELS, type Inquiry, type InquiryStatus } from "@/lib/inquiries/types";

interface Props {
  inquiries: Inquiry[];
  hydrated: boolean;
  hasFilters: boolean;
  onStatus: (id: string, status: InquiryStatus) => void;
  onClearFilters: () => void;
}

// The status select is itself the colored pill: one control, no duplicate badge.
const STATUS_STYLES: Record<InquiryStatus, string> = {
  new: "bg-(--st-new-bg) text-(--st-new-fg)",
  in_progress: "bg-(--st-progress-bg) text-(--st-progress-fg)",
  converted: "bg-(--st-converted-bg) text-(--st-converted-fg)",
  closed: "bg-(--st-closed-bg) text-(--st-closed-fg)",
};

const th = "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-muted whitespace-nowrap";
const td = "px-4 py-3.5 text-sm whitespace-nowrap";

export function InquiryTable({ inquiries, hydrated, hasFilters, onStatus, onClearFilters }: Props) {
  return (
    <div
      role="region"
      aria-label="Client inquiries"
      tabIndex={0}
      className="overflow-x-auto rounded-xl border border-line bg-surface shadow-xs"
    >
      <table className="w-full min-w-190">
        <thead className="border-b border-line bg-surface-muted">
          <tr>
            <th scope="col" className={th}>Client</th>
            <th scope="col" className={th}>Company</th>
            <th scope="col" className={th}>Email</th>
            <th scope="col" className={th}>Service</th>
            <th scope="col" className={th}>Received</th>
            <th scope="col" className={th}>Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {!hydrated ? (
            <tr>
              <td colSpan={6} className={`${td} py-12 text-center text-ink-muted`}>Loading…</td>
            </tr>
          ) : inquiries.length === 0 ? (
            <tr>
              <td colSpan={6} className={`${td} py-12 text-center text-ink-muted`}>
                <p className="font-medium text-ink">No inquiries found</p>
                {hasFilters && (
                  <button
                    type="button"
                    id="clear-filters"
                    onClick={onClearFilters}
                    className="mt-1 font-medium text-accent underline underline-offset-2"
                  >
                    Clear filters
                  </button>
                )}
              </td>
            </tr>
          ) : (
            inquiries.map((i) => (
              <tr key={i.id} className="transition-colors hover:bg-surface-muted">
                <th scope="row" id={`client-${i.id}`} tabIndex={-1} className={`${td} text-left font-medium`}>{i.name}</th>
                <td className={td}>{i.company}</td>
                <td className={`${td} text-ink-muted`}>{i.email}</td>
                <td className={td}>{i.service}</td>
                <td className={`${td} tabular-nums text-ink-muted`}>{i.receivedDate}</td>
                <td className={td}>
                  <div className="relative inline-block">
                    <select
                      aria-label={`Status for ${i.name}`}
                      value={i.status}
                      onChange={(e) => onStatus(i.id, e.target.value as InquiryStatus)}
                      className={`cursor-pointer appearance-none rounded-full py-1 pl-3 pr-7 text-xs font-medium ${STATUS_STYLES[i.status]}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-surface text-ink">
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 ${STATUS_STYLES[i.status].split(" ")[1]}`}
                    >
                      <path d="m5 8 5 5 5-5" />
                    </svg>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
