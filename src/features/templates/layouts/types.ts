import type { InvoiceDoc } from '@/types/document';
import type { DocumentTotals } from '@/lib/totals';
import type { TemplateConfig } from '@/types/template';
import type { EditProps } from '../editTypes';

export interface LayoutProps extends EditProps {
  doc: InvoiceDoc;
  template: TemplateConfig;
  totals: DocumentTotals;
  items: InvoiceDoc['items'];
  startIndex: number;
  pageIndex: number;
  pageCount: number;
}
