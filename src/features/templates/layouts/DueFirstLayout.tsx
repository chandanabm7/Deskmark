import { formatDate } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { BusinessBlock } from '../parts/BusinessBlock';
import { ClientBlock } from '../parts/ClientBlock';
import { ContinuationHeader } from '../parts/ContinuationHeader';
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

/** Amount Due First: a large amount and due date at the top, table below. */
export function DueFirstLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;
  const isQuote = doc.type === 'quote';

  return (
    <div className="if-page-inner if-l-duefirst">
      {first ? (
        <>
          <header className="if-df-hero">
            <div className="if-df-brand">
              <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} compact />
              <BusinessBlock doc={doc} editable={editable} onChange={onChange} showContact={false} showState={false} />
            </div>
            <div className="if-df-due">
              <div className="if-df-due-top">
                <span className="if-df-due-label">
                  <LabelText labelKey="amountDue" labels={doc.labels} editable={editable} onChange={onChange} />
                </span>
                <span className="if-df-due-chip">
                  {isQuote ? 'Valid until' : 'Due'} {formatDate(doc.dueDate, doc.dateFormat)}
                </span>
              </div>
              <div className="if-df-due-amount if-tnum">{formatMoney(totals.balancePaise, doc.currency)}</div>
              <div className="if-df-due-sub">
                {isQuote ? 'Quotation' : 'Invoice'} {doc.number}
                {doc.client.name ? ` for ${doc.client.name}` : ''}
              </div>
            </div>
          </header>
          <div className="if-df-bar">
            <div className="if-df-doc">
              <h1 className="if-doc-title if-df-title">
                <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
              </h1>
            </div>
            <MetaFields doc={doc} editable={editable} onChange={onChange} compact className="if-df-meta" />
          </div>
          <div className="if-df-parties">
            <ClientBlock doc={doc} editable={editable} onChange={onChange} showContact showState={false} />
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
          <div className="if-tail if-df-tail">
            <div className="if-df-summary">
              <div className="if-df-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <TotalsPanel
                doc={doc}
                template={template}
                totals={totals}
                editable={editable}
                onChange={onChange}
                className="if-df-totals"
              />
            </div>
            <SignatureBlock
              doc={doc}
              editable={editable}
              onChange={onChange}
              allowEdit={template.supports.signature}
              className="if-df-sign"
            />
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
