import type { InvoiceDoc } from '@/types/document';
import { cn } from '@/lib/cn';
import { AmountInWords } from '../parts/AmountInWords';
import { BusinessBlock } from '../parts/BusinessBlock';
import { ClientBlock } from '../parts/ClientBlock';
import { ContinuationHeader } from '../parts/ContinuationHeader';
import { Field } from '../parts/Field';
import { ItemsTable } from '../parts/ItemsTable';
import { LabelText } from '../parts/LabelText';
import { LogoView } from '../parts/LogoView';
import { MetaFields } from '../parts/MetaFields';
import { NotesBlock } from '../parts/NotesBlock';
import { PageFooter } from '../parts/PageFooter';
import { PaymentBlock } from '../parts/PaymentBlock';
import { SignatureBlock } from '../parts/SignatureBlock';
import { TotalsPanel } from '../parts/TotalsPanel';
import type { LayoutProps } from './types';

/**
 * Full accounting grid. Ledger uses a dense green grid, Tax Invoice adds the GST
 * fields and amount in words, Retail Counter adds SKU, MRP, discount and Net.
 */
export function GridLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;
  const isGst = template.variant === 'gst';
  const isRetail = template.variant === 'retail';
  const showGstFields = isGst || isRetail;
  const canEdit = editable && Boolean(onChange);

  return (
    <div className={cn('if-page-inner if-l-grid', `if-l-grid--${template.variant}`)}>
      {first ? (
        <>
          <header className={cn('if-gr-header', `if-gr-header--${template.headerStyle}`)}>
            <div className="if-gr-top">
              <div className="if-gr-brand">
                <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} />
                <BusinessBlock doc={doc} editable={editable} onChange={onChange} showContact showState={showGstFields} />
              </div>
              <div className="if-gr-titlebox">
                <h1 className="if-doc-title if-gr-title">
                  <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
                </h1>
                <MetaFields doc={doc} editable={editable} onChange={onChange} />
              </div>
            </div>
          </header>
          <div className="if-gr-parties">
            <ClientBlock doc={doc} editable={editable} onChange={onChange} showState={showGstFields} />
            {showGstFields ? (
              <div className="if-supply">
                <span className="if-supply-label">Place of supply</span>
                {canEdit ? (
                  <Field
                    value={doc.placeOfSupply}
                    onChange={(next) =>
                      onChange?.((d: InvoiceDoc) => ({ ...d, placeOfSupply: next }), 'placeOfSupply')
                    }
                    ariaLabel="Place of supply"
                    placeholder="State"
                    maxLength={80}
                    skipTab
                  />
                ) : (
                  <span className="if-supply-value">{doc.placeOfSupply}</span>
                )}
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <ContinuationHeader doc={doc} />
      )}

      <div className="if-page-body">
        <ItemsTable
          doc={doc}
          template={template}
          items={items}
          startIndex={startIndex}
          totals={totals}
          editable={editable}
          onChange={onChange}
        />
        {last ? (
          <div className={cn('if-tail if-gr-tail', `if-gr-tail--${template.variant}`)}>
            {template.variant === 'gst' || isRetail ? (
              <AmountInWords doc={doc} totals={totals} editable={editable} onChange={onChange} className="if-gr-words" />
            ) : null}
            <div className="if-gr-summary">
              <div className="if-gr-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <TotalsPanel
                doc={doc}
                template={template}
                totals={totals}
                editable={editable}
                onChange={onChange}
                className="if-gr-totals"
              />
            </div>
            <SignatureBlock
              doc={doc}
              editable={editable}
              onChange={onChange}
              allowEdit={template.supports.signature}
              className="if-gr-sign"
            />
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
