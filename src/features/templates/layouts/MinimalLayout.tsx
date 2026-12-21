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
 * Minimal: Whitespace uses light type and no rules. Elegant keeps the same calm
 * structure but adds serif headings, hairlines and boxed totals.
 */
export function MinimalLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;
  const elegant = template.variant === 'elegant';

  return (
    <div className={cn('if-page-inner if-l-minimal', elegant ? 'if-l-minimal--elegant' : 'if-l-minimal--whitespace')}>
      {first ? (
        <>
          <header className="if-mn-header">
            <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} />
            <div className="if-mn-top">
              <div className="if-mn-brand">
                <BusinessBlock doc={doc} editable={editable} onChange={onChange} showContact={false} />
              </div>
              <div className="if-mn-meta">
                <h1 className="if-doc-title if-mn-title">
                  <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
                </h1>
                <MetaFields doc={doc} editable={editable} onChange={onChange} />
              </div>
            </div>
          </header>
          <div className="if-mn-parties">
            <ClientBlock doc={doc} editable={editable} onChange={onChange} showContact={false} showState={elegant} />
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
          <div className="if-tail if-mn-tail">
            <TotalsPanel
              doc={doc}
              template={template}
              totals={totals}
              editable={editable}
              onChange={onChange}
              className="if-mn-totals"
            />
            <div className="if-mn-below">
              <div className="if-mn-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <SignatureBlock
                doc={doc}
                editable={editable}
                onChange={onChange}
                allowEdit={template.supports.signature}
                className="if-mn-sign"
              />
            </div>
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
