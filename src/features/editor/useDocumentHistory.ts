'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { InvoiceDoc } from '@/types/document';
import type { DocChangeHandler } from '@/features/templates/editTypes';

const MAX_HISTORY = 60;

export interface DocumentHistory {
  doc: InvoiceDoc;
  applyChange: DocChangeHandler;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  replaceDoc: (next: InvoiceDoc) => void;
}

/** Local undo/redo around one document. Every applied change is saved at once. */
export function useDocumentHistory(
  initialDoc: InvoiceDoc,
  persist: (doc: InvoiceDoc) => void,
): DocumentHistory {
  const [doc, setDoc] = useState(initialDoc);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const docRef = useRef(initialDoc);
  const pastRef = useRef<InvoiceDoc[]>([]);
  const futureRef = useRef<InvoiceDoc[]>([]);
  const lastCoalesce = useRef<{ key: string; at: number } | null>(null);
  const persistRef = useRef(persist);
  persistRef.current = persist;

  const commit = useCallback((next: InvoiceDoc, stamped: boolean) => {
    const value = stamped ? { ...next, updatedAt: new Date().toISOString() } : next;
    docRef.current = value;
    setDoc(value);
    setCanUndo(pastRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
    persistRef.current(value);
  }, []);

  useEffect(() => {
    if (initialDoc.id !== docRef.current.id) {
      docRef.current = initialDoc;
      setDoc(initialDoc);
      pastRef.current = [];
      futureRef.current = [];
      lastCoalesce.current = null;
      setCanUndo(false);
      setCanRedo(false);
      return;
    }
    if (initialDoc.updatedAt !== docRef.current.updatedAt) {
      // An outside action changed the document, for example an email was sent.
      docRef.current = initialDoc;
      setDoc(initialDoc);
    }
  }, [initialDoc]);

  const applyChange: DocChangeHandler = useCallback(
    (mutator, coalesceKey) => {
      const current = docRef.current;
      const next = mutator(current);
      if (next === current) return;
      const now = Date.now();
      const last = lastCoalesce.current;
      const coalesce = Boolean(coalesceKey) && last !== null && last.key === coalesceKey && now - last.at < 800;
      if (!coalesce) {
        pastRef.current = [...pastRef.current.slice(-(MAX_HISTORY - 1)), current];
        futureRef.current = [];
      }
      lastCoalesce.current = coalesceKey ? { key: coalesceKey, at: now } : null;
      commit(next, true);
    },
    [commit],
  );

  const undo = useCallback(() => {
    const previous = pastRef.current[pastRef.current.length - 1];
    if (!previous) return;
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [docRef.current, ...futureRef.current].slice(0, MAX_HISTORY);
    lastCoalesce.current = null;
    commit(previous, false);
  }, [commit]);

  const redo = useCallback(() => {
    const next = futureRef.current[0];
    if (!next) return;
    futureRef.current = futureRef.current.slice(1);
    pastRef.current = [...pastRef.current, docRef.current].slice(-MAX_HISTORY);
    lastCoalesce.current = null;
    commit(next, false);
  }, [commit]);

  const replaceDoc = useCallback(
    (next: InvoiceDoc) => {
      pastRef.current = [...pastRef.current.slice(-(MAX_HISTORY - 1)), docRef.current];
      futureRef.current = [];
      lastCoalesce.current = null;
      commit(next, false);
    },
    [commit],
  );

  return { doc, applyChange, undo, redo, canUndo, canRedo, replaceDoc };
}
