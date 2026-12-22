'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { InvoiceDoc } from '@/types/document';
import type { TemplateConfig, TemplateFilter } from '@/types/template';
import { PAGE_DIMENSIONS } from '@/lib/pagination';
import { resolveLabels } from '@/lib/labels';
import { cn } from '@/lib/cn';
import { InvoiceDocument } from '@/features/templates/InvoiceDocument';
import {
  TEMPLATES,
  TEMPLATE_FILTERS,
  filterTemplates,
  getTemplate,
  templateSupportsType,
} from '@/features/templates/registry';

function previewDocument(doc: InvoiceDoc, template: TemplateConfig): InvoiceDoc {
  const type = templateSupportsType(template, doc.type) ? doc.type : template.supports.invoice ? 'invoice' : 'quote';
  return {
    ...doc,
    id: `preview_${doc.id}_${template.id}`,
    type,
    templateId: template.id,
    accent: template.defaultAccent,
    fontPair: template.fonts,
    columns: { ...template.defaultColumns },
    labels: resolveLabels(template, type),
    advancePercent: template.variant === 'proforma' ? doc.advancePercent || 30 : 0,
    business: {
      ...doc.business,
      name: doc.business.name.trim() || 'Acme Studio',
      gstin: doc.business.gstin || '27ABCDE1234F1Z5',
      state: doc.business.state || 'Maharashtra',
    },
    client: {
      ...doc.client,
      name: doc.client.name.trim() || 'Nimbus Foods Pvt Ltd',
      contact: doc.client.contact.trim() || 'Riya Shah',
      email: doc.client.email.trim() || 'riya.shah@nimbusfoods.in',
      address: doc.client.address.trim() || '4th Floor, Prestige Towers, Bengaluru 560025',
    },
    items:
      doc.items.length > 0 && doc.items.some((item) => item.description.trim() || item.ratePaise > 0)
        ? doc.items.slice(0, 3)
        : [
            {
              ...doc.items[0]!,
              description: 'Brand identity design',
              quantity: 1,
              ratePaise: 750_000,
              taxPercent: 18,
            },
            {
              ...doc.items[0]!,
              id: `${doc.items[0]!.id}_b`,
              description: 'Social launch kit',
              quantity: 1,
              ratePaise: 250_000,
              taxPercent: 18,
            },
          ],
    notes: doc.notes.trim() || 'Covers the brand style guide and launch posts.',
    terms: doc.terms.trim() || 'Payment due within 15 days.',
  };
}

const TemplateThumb = memo(function TemplateThumb({
  doc,
  selected,
  onSelect,
}: {
  doc: InvoiceDoc;
  selected: boolean;
  onSelect: () => void;
}) {
  const template = getTemplate(doc.templateId);
  const dims = PAGE_DIMENSIONS[doc.pageSize];
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.14);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => {
      const width = frame.clientWidth;
      if (width > 0) setScale(width / dims.width);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [dims.width]);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${template.name} template`}
      className={cn(
        'group flex min-w-0 flex-col gap-1.5 rounded-panel border bg-panel p-1.5 text-left transition-colors duration-fast',
        selected
          ? 'border-ultramarine ring-2 ring-ultramarine-soft'
          : 'border-hairline hover:border-ink-muted',
      )}
    >
      <span
        ref={frameRef}
        className="relative block w-full overflow-hidden rounded-[5px] border border-hairline bg-white"
        style={{ height: dims.height * scale }}
      >
        <span
          className="pointer-events-none absolute left-0 top-0 block origin-top-left"
          style={{ width: dims.width, height: dims.height, transform: `scale(${scale})` }}
          aria-hidden
        >
          <InvoiceDocument doc={doc} editable={false} maxPages={1} />
        </span>
      </span>
      <span className="flex min-w-0 items-center gap-1.5 px-0.5">
        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: doc.accent }} aria-hidden />
        <span className="truncate text-[11px] font-medium leading-tight text-ink">{template.name}</span>
      </span>
    </button>
  );
});

export interface TemplatePanelProps {
  doc: InvoiceDoc;
  onSelect: (templateId: string) => void;
}

export function TemplatePanel({ doc, onSelect }: TemplatePanelProps) {
  const [filter, setFilter] = useState<'all' | TemplateFilter>('all');
  const templates = useMemo(() => filterTemplates(filter), [filter]);
  const previews = useMemo(() => {
    const map = new Map<string, InvoiceDoc>();
    for (const template of TEMPLATES) map.set(template.id, previewDocument(doc, template));
    return map;
  }, [doc]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-hairline px-3 py-3">
        <p className="section-label mb-2">Templates</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter templates">
          {TEMPLATE_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cn('chip min-h-8 px-2.5 text-[11px]', filter === item.id && 'chip-active')}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2.5">
          {templates.map((template) => (
            <TemplateThumb
              key={template.id}
              doc={previews.get(template.id) ?? doc}
              selected={doc.templateId === template.id}
              onSelect={() => onSelect(template.id)}
            />
          ))}
        </div>
        {templates.length === 0 ? (
          <p className="p-4 text-sm text-ink-muted">No templates match this filter.</p>
        ) : null}
      </div>
    </div>
  );
}
