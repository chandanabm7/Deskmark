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

/** Compact: tight type and padding so 20 or more rows fit on one page. */
export function CompactLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;

  return (
    <div className="if-page-inner if-l-compact">
      {first ? (
        <>
          <header className="if-cp-header">
            <div className="if-cp-brand">
              <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} compact />
              <BusinessBlock doc={doc} editable={editable} onChange={onChange} showContact showState showName />
            </div>
            <div className="if-cp-heading">
              <h1 className="if-doc-title if-cp-title">
                <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
              </h1>
              <MetaFields doc={doc} editable={editable} onChange={onChange} compact />
            </div>
          </header>
          <div className="if-cp-parties">
            <ClientBlock doc={doc} editable={editable} onChange={onChange} showContact showState />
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
          <div className="if-tail if-cp-tail">
            <div className="if-cp-summary">
              <div className="if-cp-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <TotalsPanel
                doc={doc}
                template={template}
                totals={totals}
                editable={editable}
                onChange={onChange}
                className="if-cp-totals"
              />
            </div>
            <SignatureBlock
              doc={doc}
              editable={editable}
              onChange={onChange}
              allowEdit={template.supports.signature}
              className="if-cp-sign"
            />
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
