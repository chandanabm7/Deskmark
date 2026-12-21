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

/** Sidebar: a tinted left column holds parties and meta; line items live on the right. */
export function SidebarLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;

  return (
    <div className="if-page-inner if-l-sidebar">
      <aside className="if-sb-left">
        <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} compact />
        <BusinessBlock doc={doc} editable={editable} onChange={onChange} showContact showState={false} className="if-sb-business" />
        <div className="if-sb-rule" />
        <div className="if-sb-title-wrap">
          <h1 className="if-doc-title if-sb-title">
            <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
          </h1>
          <MetaFields doc={doc} editable={editable} onChange={onChange} compact />
        </div>
        <div className="if-sb-rule" />
        <ClientBlock doc={doc} editable={editable} onChange={onChange} showContact showState={false} className="if-sb-client" />
      </aside>

      <div className="if-sb-right">
        {first ? (
          <div className="if-sb-right-top">
            <span className="if-sb-kicker">Line items</span>
            <span className="if-sb-top-number if-tnum">{doc.number}</span>
          </div>
        ) : (
          <ContinuationHeader doc={doc} className="if-sb-cont" />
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
            <div className="if-tail if-sb-tail">
              <div className="if-sb-summary">
                <div className="if-sb-side">
                  <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                  <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
                </div>
                <TotalsPanel
                  doc={doc}
                  template={template}
                  totals={totals}
                  editable={editable}
                  onChange={onChange}
                  className="if-sb-totals"
                />
              </div>
              <SignatureBlock
                doc={doc}
                editable={editable}
                onChange={onChange}
                allowEdit={template.supports.signature}
                className="if-sb-sign"
              />
            </div>
          ) : null}
        </div>
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
