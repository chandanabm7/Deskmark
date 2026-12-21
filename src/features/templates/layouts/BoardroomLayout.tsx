import { cn } from '@/lib/cn';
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

/**
 * Boardroom: corporate two-tone header and boxed totals. Proforma reuses it with
 * a clear "not a tax invoice" banner, an advance row and a balance-due total.
 */
export function BoardroomLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;
  const proforma = template.variant === 'proforma';

  return (
    <div className={cn('if-page-inner if-l-boardroom', proforma && 'if-l-boardroom--proforma')}>
      {first ? (
        <>
          <header className="if-br-header">
            <div className="if-br-top">
              <div className="if-br-brand">
                <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} />
                <BusinessBlock doc={doc} editable={editable} onChange={onChange} showContact={false} showState={proforma} />
              </div>
              <div className="if-br-heading">
                <h1 className="if-doc-title if-br-title">
                  <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
                </h1>
                <MetaFields doc={doc} editable={editable} onChange={onChange} className="if-br-meta" />
              </div>
            </div>
            <div className="if-br-sub">
              <ClientBlock doc={doc} editable={editable} onChange={onChange} showContact showState={proforma} />
            </div>
          </header>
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
          <div className="if-tail if-br-tail">
            {proforma ? (
              <div className="if-proforma-banner" role="note">
                <strong>Proforma invoice, not a tax invoice.</strong>
                <span> It shows the advance and balance before work starts. No tax is payable on this proforma.</span>
              </div>
            ) : null}
            <div className="if-br-summary">
              <div className="if-br-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <TotalsPanel
                doc={doc}
                template={template}
                totals={totals}
                editable={editable}
                onChange={onChange}
                className="if-br-totals"
              />
            </div>
            <SignatureBlock
              doc={doc}
              editable={editable}
              onChange={onChange}
              allowEdit={template.supports.signature}
              className="if-br-sign"
            />
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
