'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AppSettings, Client, DocType, InvoiceDoc, Theme } from '@/types/document';
import {
  loadActiveDocumentId,
  saveActiveDocumentId,
  saveClients,
  saveDocument,
  saveDocuments,
  saveSettings,
  initializeStorage,
  STORAGE_KEYS,
} from '@/lib/storage';
import { createId } from '@/lib/ids';
import {
  createDraftDocument,
  convertQuoteToInvoice as convertQuoteHelper,
  duplicateDocument as duplicateHelper,
  markPaid,
  reconcileStatuses,
  withEffectiveStatus,
} from '@/lib/document';
import { nextDocumentNumber } from '@/lib/numbering';
import { todayIso } from '@/lib/dates';
import { getTemplate } from '@/features/templates/registry';

export interface ToastOptions {
  tone?: 'default' | 'success' | 'error';
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

export interface ToastItem {
  id: number;
  message: string;
  tone: 'default' | 'success' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

interface AppContextValue {
  ready: boolean;
  documents: InvoiceDoc[];
  clients: Client[];
  settings: AppSettings;
  emailConfigured: boolean;
  toasts: ToastItem[];
  toast: (message: string, options?: ToastOptions) => void;
  dismissToast: (id: number) => void;
  setTheme: (theme: Theme) => void;
  createDocument: (type: DocType) => InvoiceDoc;
  updateDocument: (doc: InvoiceDoc, options?: { touch?: boolean }) => void;
  deleteDocument: (id: string) => InvoiceDoc | null;
  restoreDocument: (doc: InvoiceDoc) => void;
  duplicateDocument: (id: string) => InvoiceDoc | null;
  convertQuote: (id: string) => InvoiceDoc | null;
  markDocumentPaid: (id: string) => InvoiceDoc | null;
  saveClientRecord: (client: Client) => void;
  removeClientRecord: (id: string) => void;
  updateSettings: (next: AppSettings) => void;
  importBackup: (data: { documents: InvoiceDoc[]; clients: Client[]; settings: AppSettings }) => void;
  setActiveDocument: (id: string) => void;
  getDocument: (id: string) => InvoiceDoc | null;
}

const AppContext = createContext<AppContextValue | null>(null);

function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', dark);
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // Storage can be full or blocked; the UI still works for this session.
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [documents, setDocuments] = useState<InvoiceDoc[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);
  const docsRef = useRef<InvoiceDoc[]>([]);
  const clientsRef = useRef<Client[]>([]);
  const settingsRef = useRef<AppSettings | null>(null);

  const toast = useCallback((message: string, options: ToastOptions = {}) => {
    toastId.current += 1;
    const id = toastId.current;
    const item: ToastItem = {
      id,
      message,
      tone: options.tone ?? 'default',
      actionLabel: options.actionLabel,
      onAction: options.onAction,
    };
    setToasts((current) => [...current.slice(-2), item]);
    const duration = options.duration ?? 4200;
    if (duration > 0) {
      window.setTimeout(() => {
        setToasts((current) => current.filter((toastItem) => toastItem.id !== id));
      }, duration);
    }
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const initial = initializeStorage(new Date());
    const today = todayIso();
    const reconciled = reconcileStatuses(initial.documents, today);
    const nextDocs = reconciled;
    saveDocuments(nextDocs);
    docsRef.current = nextDocs;
    clientsRef.current = initial.clients;
    settingsRef.current = initial.settings;
    setDocuments(nextDocs);
    setClients(initial.clients);
    setSettings(initial.settings);
    setReady(true);
    applyTheme(initial.settings.theme);
  }, []);

  useEffect(() => {
    if (!settings) return;
    applyTheme(settings.theme);
    if (settings.theme !== 'system' || typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => applyTheme('system');
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [settings]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/config', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { emailConfigured?: boolean } | null) => {
        if (!cancelled && body) setEmailConfigured(Boolean(body.emailConfigured));
      })
      .catch(() => {
        if (!cancelled) setEmailConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const warnSaveFailed = useCallback(() => {
    toast('Could not save to this browser. Storage may be full. Export a backup now.', { tone: 'error' });
  }, [toast]);

  const persistDocs = useCallback(
    (next: InvoiceDoc[]) => {
      docsRef.current = next;
      setDocuments(next);
      if (!saveDocuments(next)) warnSaveFailed();
    },
    [warnSaveFailed],
  );

  const updateDocument = useCallback(
    (doc: InvoiceDoc, options: { touch?: boolean } = {}) => {
      const stamped = options.touch === false ? doc : { ...doc, updatedAt: new Date().toISOString() };
      const exists = docsRef.current.some((item) => item.id === stamped.id);
      const next = exists
        ? docsRef.current.map((item) => (item.id === stamped.id ? stamped : item))
        : [stamped, ...docsRef.current];
      persistDocs(next);
    },
    [persistDocs],
  );

  const getDocument = useCallback((id: string) => {
    return docsRef.current.find((item) => item.id === id) ?? null;
  }, []);

  const setActiveDocument = useCallback((id: string) => {
    saveActiveDocumentId(id);
  }, []);

  const createDocument = useCallback(
    (type: DocType) => {
      const currentSettings = settingsRef.current;
      if (!currentSettings) throw new Error('Storage is not ready.');
      const template = getTemplate(type === 'quote' ? 'quotation' : 'classic');
      const nowIso = new Date().toISOString();
      const today = todayIso();
      const doc = createDraftDocument({
        template,
        type,
        number: nextDocumentNumber(docsRef.current, type),
        settings: currentSettings,
        nowIso,
        issueDate: today,
      });
      updateDocument(doc);
      saveActiveDocumentId(doc.id);
      return doc;
    },
    [updateDocument],
  );

  const deleteDocument = useCallback(
    (id: string) => {
      const removed = docsRef.current.find((item) => item.id === id) ?? null;
      if (!removed) return null;
      persistDocs(docsRef.current.filter((item) => item.id !== id));
      return removed;
    },
    [persistDocs],
  );

  const restoreDocument = useCallback(
    (doc: InvoiceDoc) => {
      if (!saveDocument(doc)) warnSaveFailed();
      const next = [doc, ...docsRef.current.filter((item) => item.id !== doc.id)];
      docsRef.current = next;
      setDocuments(next);
    },
    [warnSaveFailed],
  );

  const duplicateDocument = useCallback((id: string) => {
    const source = docsRef.current.find((item) => item.id === id);
    if (!source) return null;
    const nowIso = new Date().toISOString();
    const copy = duplicateHelper(source, docsRef.current, todayIso(), nowIso);
    updateDocument(copy);
    return copy;
  }, [updateDocument]);

  const convertQuote = useCallback((id: string) => {
    const quote = docsRef.current.find((item) => item.id === id);
    if (!quote || quote.type !== 'quote') return null;
    const nowIso = new Date().toISOString();
    const invoice = convertQuoteHelper(quote, docsRef.current, todayIso(), nowIso);
    updateDocument(invoice);
    return invoice;
  }, [updateDocument]);

  const markDocumentPaid = useCallback(
    (id: string) => {
      const doc = docsRef.current.find((item) => item.id === id);
      if (!doc) return null;
      const next = markPaid(doc, new Date().toISOString());
      updateDocument(next, { touch: false });
      return next;
    },
    [updateDocument],
  );

  const persistClients = useCallback(
    (next: Client[]) => {
      clientsRef.current = next;
      setClients(next);
      if (!saveClients(next)) warnSaveFailed();
    },
    [warnSaveFailed],
  );

  const saveClientRecord = useCallback(
    (client: Client) => {
      const existing = clientsRef.current.some((item) => item.id === client.id);
      const next = existing
        ? clientsRef.current.map((item) => (item.id === client.id ? client : item))
        : [client, ...clientsRef.current];
      persistClients(next);
    },
    [persistClients],
  );

  const removeClientRecord = useCallback(
    (id: string) => {
      persistClients(clientsRef.current.filter((item) => item.id !== id));
    },
    [persistClients],
  );

  const updateSettings = useCallback(
    (next: AppSettings) => {
      settingsRef.current = next;
      setSettings(next);
      if (!saveSettings(next)) warnSaveFailed();
      applyTheme(next.theme);
      // Business details are shared by every document, so a new UPI ID or logo
      // in Settings must also reach invoices that already exist. Documents that
      // already match the new profile are left alone, so their edit time stays.
      const businessJson = JSON.stringify(next.business);
      const needsSync = docsRef.current.some((doc) => JSON.stringify(doc.business) !== businessJson);
      if (needsSync) {
        const nowIso = new Date().toISOString();
        persistDocs(
          docsRef.current.map((doc) =>
            JSON.stringify(doc.business) === businessJson
              ? doc
              : { ...doc, business: { ...next.business }, updatedAt: nowIso },
          ),
        );
      }
    },
    [persistDocs, warnSaveFailed],
  );

  const setTheme = useCallback(
    (theme: Theme) => {
      const current = settingsRef.current;
      if (!current) return;
      const next = { ...current, theme };
      settingsRef.current = next;
      setSettings(next);
      if (!saveSettings(next)) warnSaveFailed();
      applyTheme(theme);
    },
    [warnSaveFailed],
  );

  const importBackup = useCallback(
    (data: { documents: InvoiceDoc[]; clients: Client[]; settings: AppSettings }) => {
      const reconciled = reconcileStatuses(data.documents, todayIso());
      docsRef.current = reconciled;
      clientsRef.current = data.clients;
      settingsRef.current = data.settings;
      setDocuments(reconciled);
      setClients(data.clients);
      setSettings(data.settings);
      const saved = [
        saveDocuments(reconciled),
        saveClients(data.clients),
        saveSettings(data.settings),
      ];
      if (saved.includes(false)) warnSaveFailed();
      if (reconciled[0]) saveActiveDocumentId(reconciled[0].id);
      applyTheme(data.settings.theme);
    },
    [warnSaveFailed],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      documents,
      clients,
      settings: settings ?? ({} as AppSettings),
      emailConfigured,
      toasts,
      toast,
      dismissToast,
      setTheme,
      createDocument,
      updateDocument,
      deleteDocument,
      restoreDocument,
      duplicateDocument,
      convertQuote,
      markDocumentPaid,
      saveClientRecord,
      removeClientRecord,
      updateSettings,
      importBackup,
      setActiveDocument,
      getDocument,
    }),
    [
      ready,
      documents,
      clients,
      settings,
      emailConfigured,
      toasts,
      toast,
      dismissToast,
      setTheme,
      createDocument,
      updateDocument,
      deleteDocument,
      restoreDocument,
      duplicateDocument,
      convertQuote,
      markDocumentPaid,
      saveClientRecord,
      removeClientRecord,
      updateSettings,
      importBackup,
      setActiveDocument,
      getDocument,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider.');
  return context;
}

export function createClientRecord(input: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Client {
  const now = new Date().toISOString();
  return { ...input, id: createId('client'), createdAt: now, updatedAt: now };
}

export function effectiveDocumentStatus(doc: InvoiceDoc): InvoiceDoc {
  return withEffectiveStatus(doc, todayIso());
}
