"use client";

import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { filterInquiries, type StatusFilter } from "@/lib/inquiries/filter";
import { computeStats } from "@/lib/inquiries/stats";
import { describeRemoval, withStatus } from "@/lib/inquiries/status-change";
import type { InquiryStatus } from "@/lib/inquiries/types";
import { useInquiries } from "@/lib/inquiries/use-inquiries";
import { InquiryForm } from "./inquiry-form";
import { InquiryTable } from "./inquiry-table";
import { InquiryToolbar } from "./inquiry-toolbar";
import { SummaryCards } from "./summary-cards";

export function Dashboard() {
  const { inquiries, hydrated, storageError, invalidCount, add, setStatus, dismissError } =
    useInquiries();
  const [announcement, setAnnouncement] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatusFilter] = useState<StatusFilter>("all");
  const [formOpen, setFormOpen] = useState(false);

  const stats = useMemo(() => computeStats(inquiries), [inquiries]);
  const visible = useMemo(() => filterInquiries(inquiries, query, status), [inquiries, query, status]);
  const hasFilters = query.trim() !== "" || status !== "all";

  function handleStatus(id: string, next: InquiryStatus) {
    const after = filterInquiries(withStatus(inquiries, id, next), query, status);
    const removal = describeRemoval(visible, after, id, next);
    flushSync(() => {
      setStatus(id, next);
      setAnnouncement(removal?.message ?? "");
    });
    if (!removal) return;
    // Focus the neighbouring row's name, not its select, so a repeated
    // arrow key cannot change a second inquiry by accident.
    const target = removal.focusId ? `client-${removal.focusId}` : "clear-filters";
    document.getElementById(target)?.focus();
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <p role="status" className="sr-only">{announcement}</p>
      {storageError && (
        <div role="alert" className="flex items-start justify-between gap-4 rounded-lg bg-(--st-progress-bg) p-3 text-sm text-(--st-progress-fg)">
          <p>
            {storageError === "corrupt"
              ? "Saved data was unreadable, so sample data is shown. The original will be backed up before it is overwritten."
              : storageError === "invalid"
                ? `${invalidCount} saved ${invalidCount === 1 ? "record is" : "records are"} invalid and not shown. The original data will be backed up before it is overwritten.`
                : storageError === "backup-failed"
                  ? "The original saved data couldn't be backed up, so it was left untouched. Changes will be lost on reload."
                  : "Changes can't be saved in this browser and will be lost on reload."}
          </p>
          <button type="button" onClick={dismissError} className="font-medium underline underline-offset-2">Dismiss</button>
        </div>
      )}
      <SummaryCards stats={stats} />
      <InquiryToolbar
        query={query}
        status={status}
        onQuery={setQuery}
        onStatus={setStatusFilter}
        onAdd={() => setFormOpen(true)}
      />
      <InquiryTable
        inquiries={visible}
        hydrated={hydrated}
        hasFilters={hasFilters}
        onStatus={handleStatus}
        onClearFilters={() => {
          setQuery("");
          setStatusFilter("all");
        }}
      />
      <InquiryForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={add} />
    </div>
  );
}
