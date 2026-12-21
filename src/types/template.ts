import type { ColumnKey, DocumentColumns, DocumentLabels, FontPairId, LogoAlign } from './document';

export type TemplateFilter = 'invoice' | 'quote' | 'gst' | 'service' | 'minimal';

export type TemplateLayoutId =
  | 'classic'
  | 'grid'
  | 'minimal'
  | 'band'
  | 'sidebar'
  | 'boardroom'
  | 'studio'
  | 'thermal'
  | 'hourly'
  | 'due-first'
  | 'compact';

export type TemplateDensity = 'airy' | 'regular' | 'dense';

export type TemplateTableStyle = 'ruled' | 'grid' | 'borderless' | 'banded' | 'dashed';

export type TemplateHeaderStyle =
  | 'split'
  | 'band'
  | 'minimal'
  | 'sidebar'
  | 'two-tone'
  | 'oversized'
  | 'ticket'
  | 'statement'
  | 'boxed';

export type TemplateTotalsStyle = 'plain' | 'boxed' | 'highlight' | 'stacked';

export type TemplateVariant = 'default' | 'gst' | 'quotation' | 'proforma' | 'retail' | 'elegant';

export interface TemplateSupports {
  invoice: boolean;
  quote: boolean;
  gst: boolean;
  service: boolean;
  minimal: boolean;
  retail: boolean;
  logo: boolean;
  signature: boolean;
  upiQr: boolean;
}

export interface TemplateConfig {
  id: string;
  name: string;
  category: TemplateFilter;
  layout: TemplateLayoutId;
  variant: TemplateVariant;
  fonts: FontPairId;
  defaultAccent: string;
  density: TemplateDensity;
  tableStyle: TemplateTableStyle;
  headerStyle: TemplateHeaderStyle;
  totalsStyle: TemplateTotalsStyle;
  defaultColumns: DocumentColumns;
  defaultLabels: Partial<DocumentLabels>;
  supports: TemplateSupports;
}

export interface FontPair {
  id: FontPairId;
  name: string;
  heading: string;
  body: string;
  headingStack: string;
  bodyStack: string;
}

export interface TemplateSelectionState {
  selectedTemplateId: string;
  filter: 'all' | TemplateFilter;
}

export type { ColumnKey, FontPairId, LogoAlign };
