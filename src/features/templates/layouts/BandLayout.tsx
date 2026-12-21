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

/** Bold Band: a full-bleed accent header with a large white document title. */
export function BandLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;

  return (
    <div className="if-page-inner if-l-band">
      {first ? (
        <>
          <header className="if-bd-band">
            <div className="if-bd-brand">
              <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} />
              <BusinessBlock doc={doc} editable={editable} onChange={onChange} showContact={false} />
            </div>
            <div className="if-bd-heading">
              <h1 className="if-doc-title if-bd-title">
                <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
              </h1>
              <MetaFields doc={doc} editable={editable} onChange={onChange} className="if-bd-meta" />
            </div>
          </header>
          <div className="if-bd-parties">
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
          <div className="if-tail if-bd-tail">
            <div className="if-bd-summary">
              <div className="if-bd-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <TotalsPanel
                doc={doc}
                template={template}
                totals={totals}
                editable={editable}
                onChange={onChange}
                className="if-bd-totals"
              />
            </div>
            <SignatureBlock
              doc={doc}
              editable={editable}
              onChange={onChange}
              allowEdit={template.supports.signature}
              className="if-bd-sign"
            />
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
