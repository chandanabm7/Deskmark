import type { CSSProperties, ReactElement } from 'react';
import type { InvoiceDoc } from '@/types/document';
import { paginateDocument } from '@/lib/pagination';
import { computeTotals } from '@/lib/totals';
import { cn } from '@/lib/cn';
import type { TemplateLayoutId } from '@/types/template';
import type { DocChangeHandler } from './editTypes';
import { getFontPair } from './fontPairs';
import { getTemplate } from './registry';
import { PaidStamp } from './parts/PaidStamp';
import { ClassicLayout } from './layouts/ClassicLayout';
import { GridLayout } from './layouts/GridLayout';
import { MinimalLayout } from './layouts/MinimalLayout';
import { BandLayout } from './layouts/BandLayout';
import { SidebarLayout } from './layouts/SidebarLayout';
import { BoardroomLayout } from './layouts/BoardroomLayout';
import { StudioLayout } from './layouts/StudioLayout';
import { ThermalLayout } from './layouts/ThermalLayout';
import { HourlyLayout } from './layouts/HourlyLayout';
import { DueFirstLayout } from './layouts/DueFirstLayout';
import { CompactLayout } from './layouts/CompactLayout';
import type { LayoutProps } from './layouts/types';

const LAYOUTS: Record<TemplateLayoutId, (props: LayoutProps) => ReactElement> = {
  classic: ClassicLayout,
  grid: GridLayout,
  minimal: MinimalLayout,
  band: BandLayout,
  sidebar: SidebarLayout,
  boardroom: BoardroomLayout,
  studio: StudioLayout,
  thermal: ThermalLayout,
  hourly: HourlyLayout,
  'due-first': DueFirstLayout,
  compact: CompactLayout,
};

export interface InvoiceDocumentProps {
  doc: InvoiceDoc;
  editable?: boolean;
  onChange?: DocChangeHandler;
  /** Limit rendered pages, for example to one page in a thumbnail. */
  maxPages?: number;
  className?: string;
}

/**
 * The one renderer. It draws the editable paper, gallery thumbnails, print output
 * and the server-rendered PDF. Edit mode only swaps plain text leaves for fields.
 */
export function InvoiceDocument({ doc, editable = false, onChange, maxPages, className }: InvoiceDocumentProps) {
  const template = getTemplate(doc.templateId);
  const fontPair = getFontPair(doc.fontPair || template.fonts);
  const totals = computeTotals(doc);
  const pagination = paginateDocument(doc, template);
  const Layout = LAYOUTS[template.layout];
  const pages = pagination.pages.slice(0, maxPages ?? pagination.pages.length);

  const style = {
    '--if-accent': doc.accent || template.defaultAccent,
    '--if-font-heading': fontPair.headingStack,
    '--if-font-body': fontPair.bodyStack,
    '--if-logo-scale': String(doc.logoSize || 1),
  } as CSSProperties;

  return (
    <div
      className={cn(
        'if-doc',
        `if-template-${template.id}`,
        `if-density-${template.density}`,
        editable && 'is-editable',
        className,
      )}
      data-template={template.id}
      data-layout={template.layout}
      style={style}
    >
      {pages.map((page, pageIndex) => (
        <section
          key={pageIndex}
          className={cn('if-page', `if-page--${template.layout}`)}
          data-page-index={pageIndex}
          data-page-count={pagination.pageCount}
          style={{ width: pagination.pageWidth, height: pagination.pageHeight }}
          aria-label={`${doc.labels.documentTitle || 'Invoice'} page ${pageIndex + 1} of ${pagination.pageCount}`}
        >
          <Layout
            doc={doc}
            template={template}
            totals={totals}
            items={page.items}
            startIndex={page.startIndex}
            pageIndex={pageIndex}
            pageCount={pagination.pageCount}
            editable={editable}
            onChange={onChange}
          />
          {pageIndex === 0 ? <PaidStamp doc={doc} /> : null}
        </section>
      ))}
    </div>
  );
}
