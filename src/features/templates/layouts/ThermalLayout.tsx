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
import { TotalsPanel } from '../parts/TotalsPanel';
import type { LayoutProps } from './types';

/** Receipt: a narrow, centered thermal-style column on an A4 sheet with dashed rules. */
export function ThermalLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;

  return (
    <div className="if-page-inner if-l-thermal">
      <div className="if-th-receipt">
        {first ? (
          <>
            <header className="if-th-header">
              <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} align="center" compact />
              <BusinessBlock
                doc={doc}
                editable={editable}
                onChange={onChange}
                showName
                showContact={false}
                showState={false}
                className="if-th-business"
              />
              <div className="if-th-rule" />
              <div className="if-th-title-row">
                <h1 className="if-doc-title if-th-title">
                  <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
                </h1>
              </div>
              <MetaFields doc={doc} editable={editable} onChange={onChange} compact />
              <div className="if-th-rule" />
              <ClientBlock doc={doc} editable={editable} onChange={onChange} showContact showState={false} className="if-th-client" />
              <div className="if-th-rule" />
            </header>
          </>
        ) : (
          <ContinuationHeader doc={doc} className="if-th-cont" />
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
            <div className="if-tail if-th-tail">
              <div className="if-th-rule" />
              <TotalsPanel
                doc={doc}
                template={template}
                totals={totals}
                editable={editable}
                onChange={onChange}
                className="if-th-totals"
              />
              <div className="if-th-rule" />
              <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} className="if-th-payment" />
              <NotesBlock doc={doc} editable={editable} onChange={onChange} className="if-th-notes" />
            </div>
          ) : null}
        </div>
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
