import type { InvoiceDoc, LineItem } from '@/types/document';
import { createLineItem } from '@/lib/document';

export function updateItem(doc: InvoiceDoc, index: number, patch: Partial<LineItem>): InvoiceDoc {
  if (index < 0 || index >= doc.items.length) return doc;
  return { ...doc, items: doc.items.map((item, i) => (i === index ? { ...item, ...patch } : item)) };
}

export function addItemAfter(doc: InvoiceDoc, index: number): InvoiceDoc {
  const items = [...doc.items];
  const at = Math.min(Math.max(index + 1, 0), items.length);
  items.splice(at, 0, createLineItem());
  return { ...doc, items };
}

export function addItemAtEnd(doc: InvoiceDoc): InvoiceDoc {
  return { ...doc, items: [...doc.items, createLineItem()] };
}

export function removeItem(doc: InvoiceDoc, index: number): InvoiceDoc {
  if (index < 0 || index >= doc.items.length) return doc;
  return { ...doc, items: doc.items.filter((_, i) => i !== index) };
}

export function moveItem(doc: InvoiceDoc, from: number, to: number): InvoiceDoc {
  if (from === to || from < 0 || to < 0 || from >= doc.items.length || to >= doc.items.length) return doc;
  const items = [...doc.items];
  const [moved] = items.splice(from, 1);
  if (!moved) return doc;
  items.splice(to, 0, moved);
  return { ...doc, items };
}
