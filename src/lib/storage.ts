import type { AppSettings, Client, InvoiceDoc, PersistedState } from '@/types/document';
import {
  appSettingsSchema,
  clientSchema,
  clientsSchema,
  documentsSchema,
  invoiceDocSchema,
} from '@/types/schemas';
import { createDefaultSettings, createSeedClients, createSeedDocuments } from './seed';

/**
 * The only module that reads or writes saved data. Swapping localStorage for a
 * database later means changing this file, not the components.
 */
export const STORAGE_KEYS = {
  initialized: 'invoiceflow:v1:initialized',
  documents: 'invoiceflow:v1:documents',
  clients: 'invoiceflow:v1:clients',
  settings: 'invoiceflow:v1:settings',
  activeDoc: 'invoiceflow:v1:active-doc',
  theme: 'invoiceflow:v1:theme',
} as const;

function hasWindow(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readRaw(key: string): string | null {
  if (!hasWindow()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): boolean {
  if (!hasWindow()) return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function readJson(key: string): unknown {
  const raw = readRaw(key);
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

export function loadDocuments(): InvoiceDoc[] {
  const parsed = documentsSchema.safeParse(readJson(STORAGE_KEYS.documents));
  if (parsed.success) return parsed.data;
  const raw = readJson(STORAGE_KEYS.documents);
  if (!Array.isArray(raw)) return [];
  // Keep every valid document if one stored row is damaged.
  return raw.flatMap((entry) => {
    const one = invoiceDocSchema.safeParse(entry);
    return one.success ? [one.data] : [];
  });
}

export function saveDocuments(documents: InvoiceDoc[]): boolean {
  return writeRaw(STORAGE_KEYS.documents, JSON.stringify(documents));
}

export function saveDocument(doc: InvoiceDoc): boolean {
  const docs = loadDocuments();
  const index = docs.findIndex((d) => d.id === doc.id);
  if (index >= 0) docs[index] = doc;
  else docs.unshift(doc);
  return saveDocuments(docs);
}

export function deleteDocument(id: string): InvoiceDoc | null {
  const docs = loadDocuments();
  const removed = docs.find((d) => d.id === id) ?? null;
  if (!removed) return null;
  saveDocuments(docs.filter((d) => d.id !== id));
  return removed;
}

export function restoreDocument(doc: InvoiceDoc): boolean {
  return saveDocument(doc);
}

export function loadDocument(id: string): InvoiceDoc | null {
  return loadDocuments().find((d) => d.id === id) ?? null;
}

export function loadClients(): Client[] {
  const parsed = clientsSchema.safeParse(readJson(STORAGE_KEYS.clients));
  if (parsed.success) return parsed.data;
  const raw = readJson(STORAGE_KEYS.clients);
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry) => {
    const one = clientSchema.safeParse(entry);
    return one.success ? [one.data] : [];
  });
}

export function saveClients(clients: Client[]): boolean {
  return writeRaw(STORAGE_KEYS.clients, JSON.stringify(clients));
}

export function saveClient(client: Client): boolean {
  const clients = loadClients();
  const index = clients.findIndex((c) => c.id === client.id);
  if (index >= 0) clients[index] = client;
  else clients.unshift(client);
  return saveClients(clients);
}

export function deleteClient(id: string): boolean {
  return saveClients(loadClients().filter((c) => c.id !== id));
}

export function loadSettings(): AppSettings {
  const parsed = appSettingsSchema.safeParse(readJson(STORAGE_KEYS.settings));
  return parsed.success ? parsed.data : createDefaultSettings();
}

export function saveSettings(settings: AppSettings): boolean {
  return writeRaw(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export function loadActiveDocumentId(): string | null {
  return readRaw(STORAGE_KEYS.activeDoc);
}

export function saveActiveDocumentId(id: string): boolean {
  return writeRaw(STORAGE_KEYS.activeDoc, id);
}

export function loadPersistedState(): PersistedState {
  return { documents: loadDocuments(), clients: loadClients(), settings: loadSettings() };
}

/**
 * First run only: write realistic sample data. After that, an empty documents list
 * stays empty so the empty state can be shown (and undo still works).
 */
export function initializeStorage(now: Date = new Date()): PersistedState {
  if (hasWindow() && readRaw(STORAGE_KEYS.initialized) === '1') {
    return loadPersistedState();
  }
  const settings = createDefaultSettings();
  const clients = createSeedClients(now);
  const documents = createSeedDocuments(now, clients);
  saveSettings(settings);
  saveClients(clients);
  saveDocuments(documents);
  if (documents[0]) saveActiveDocumentId(documents[0].id);
  writeRaw(STORAGE_KEYS.initialized, '1');
  return { documents, clients, settings };
}

/** Exposed for tests and for a clean first-run simulation in the browser. */
export function isStorageInitialized(): boolean {
  return readRaw(STORAGE_KEYS.initialized) === '1';
}
