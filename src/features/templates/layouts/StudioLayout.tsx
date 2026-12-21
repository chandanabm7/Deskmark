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

/** Studio: oversized wordmark, asymmetric header and a wide airy item table. */
export function StudioLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;

  return (
    <div className="if-page-inner if-l-studio">
      {first ? (
        <>
          <header className="if-st-head">
            <div className="if-st-topline">
              <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} compact />
              <div className="if-st-doc">
                <h1 className="if-doc-title if-st-title">
                  <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
                </h1>
                <span className="if-st-number if-tnum">{doc.number}</span>
              </div>
            </div>
            <div className="if-st-main">
              <div className="if-st-name">
                <BusinessBlock doc={doc} editable={editable} onChange={onChange} showName showContact={false} />
              </div>
              <div className="if-st-meta">
                <MetaFields doc={doc} editable={editable} onChange={onChange} compact />
              </div>
            </div>
            <div className="if-st-accent-line" />
          </header>
          <div className="if-st-parties">
            <ClientBlock doc={doc} editable={editable} onChange={onChange} showContact showState={false} />
            <div className="if-st-contact">
              <BusinessBlock doc={doc} editable={editable} onChange={onChange} showName={false} showContact showState={false} />
            </div>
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
          <div className="if-tail if-st-tail">
            <div className="if-st-summary">
              <div className="if-st-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <div className="if-st-right">
                <TotalsPanel
                  doc={doc}
                  template={template}
                  totals={totals}
                  editable={editable}
                  onChange={onChange}
                  className="if-st-totals"
                />
                <SignatureBlock
                  doc={doc}
                  editable={editable}
                  onChange={onChange}
                  allowEdit={template.supports.signature}
                  className="if-st-sign"
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
