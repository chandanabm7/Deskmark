import type { InvoiceDoc } from '@/types/document';

export type DocMutator = (doc: InvoiceDoc) => InvoiceDoc;
export type DocChangeHandler = (mutator: DocMutator, coalesceKey?: string) => void;

export interface EditProps {
  editable: boolean;
  onChange?: DocChangeHandler;
}
