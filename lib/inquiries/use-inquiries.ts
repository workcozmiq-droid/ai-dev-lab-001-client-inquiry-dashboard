"use client";

import { useCallback, useEffect, useState } from "react";
import { withStatus } from "./status-change";
import { loadInquiries, saveInquiries } from "./storage";
import type { Inquiry, InquiryInput, InquiryStatus, StorageError } from "./types";

export function useInquiries() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<StorageError | null>(null);
  const [invalidCount, setInvalidCount] = useState(0);

  // localStorage is read only here, after hydration, never during render.
  useEffect(() => {
    const { inquiries: loaded, error, invalidCount: invalid } = loadInquiries();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client-only init from external storage
    setInquiries(loaded);
    setStorageError(error ?? null);
    setInvalidCount(invalid ?? 0);
    setHydrated(true);
  }, []);

  // Persist from handlers (not an effect) so init can never overwrite stored data.
  const commit = useCallback((next: Inquiry[]) => {
    setInquiries(next);
    setStorageError(saveInquiries(next));
  }, []);

  const add = useCallback(
    (input: InquiryInput) => {
      const item: Inquiry = { ...input, id: crypto.randomUUID(), status: "new" };
      commit([item, ...inquiries]);
    },
    [commit, inquiries],
  );

  const setStatus = useCallback(
    (id: string, status: InquiryStatus) =>
      commit(withStatus(inquiries, id, status)),
    [commit, inquiries],
  );

  const dismissError = useCallback(() => setStorageError(null), []);

  return { inquiries, hydrated, storageError, invalidCount, add, setStatus, dismissError };
}
