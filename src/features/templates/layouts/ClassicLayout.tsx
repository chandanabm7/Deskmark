import { formatDate } from '@/lib/dates';
import { BusinessBlock } from '../parts/BusinessBlock';
import { ClientBlock } from '../parts/ClientBlock';
import { ContinuationHeader } from '../parts/ContinuationHeader';
import { ItemsTable } from '../parts/ItemsTable';
import { LabelText } from '../parts/LabelText';
import { MetaFields } from '../parts/MetaFields';
import { NotesBlock } from '../parts/NotesBlock';
import { PageFooter } from '../parts/PageFooter';
import { PaymentBlock } from '../parts/PaymentBlock';
import { SignatureBlock } from '../parts/SignatureBlock';
import { TotalsPanel } from '../parts/TotalsPanel';
import { LogoView } from '../parts/LogoView';
import type { LayoutProps } from './types';

/** Classic: logo left, meta right, ruled table, totals right. Also used by Quotation. */
export function ClassicLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;
  const isQuote = template.variant === 'quotation';

  return (
    <div className="if-page-inner if-l-classic">
      {first ? (
        <>
          <header className="if-cl-header">
            <div className="if-cl-brand">
              <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} />
              <BusinessBlock doc={doc} editable={editable} onChange={onChange} showState={false} />
            </div>
            <div className="if-cl-meta">
              <h1 className="if-doc-title if-cl-title">
                <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
              </h1>
              <MetaFields doc={doc} editable={editable} onChange={onChange} />
            </div>
          </header>
          <div className="if-cl-parties">
            <ClientBlock doc={doc} editable={editable} onChange={onChange} showState={false} />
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
          <div className="if-tail if-cl-tail">
            {isQuote ? (
              <div className="if-quote-strip">
                <span className="if-quote-strip-label">
                  <LabelText labelKey="validity" labels={doc.labels} editable={editable} onChange={onChange} />
                </span>
                <strong>{formatDate(doc.dueDate, doc.dateFormat)}</strong>
                <span className="if-quote-strip-text">Sign below to accept this quotation.</span>
              </div>
            ) : null}
            <div className="if-cl-summary">
              <div className="if-cl-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <TotalsPanel
                doc={doc}
                template={template}
                totals={totals}
                editable={editable}
                onChange={onChange}
                className="if-cl-totals"
              />
            </div>
            <SignatureBlock
              doc={doc}
              editable={editable}
              onChange={onChange}
              allowEdit={template.supports.signature}
              acceptance={isQuote}
              className="if-cl-sign"
            />
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
