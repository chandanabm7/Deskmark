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

/** Hourly: a project and billing-period strip above an hours x rate table. */
export function HourlyLayout({ doc, template, totals, items, startIndex, pageIndex, pageCount, editable, onChange }: LayoutProps) {
  const first = pageIndex === 0;
  const last = pageIndex === pageCount - 1;
  const canEdit = editable && Boolean(onChange);

  return (
    <div className="if-page-inner if-l-hourly">
      {first ? (
        <>
          <header className="if-hr-header">
            <div className="if-hr-top">
              <div className="if-hr-brand">
                <LogoView doc={doc} editable={editable} onChange={onChange} allowEdit={template.supports.logo} compact />
                <BusinessBlock doc={doc} editable={editable} onChange={onChange} showContact={false} />
              </div>
              <div className="if-hr-heading">
                <h1 className="if-doc-title if-hr-title">
                  <LabelText labelKey="documentTitle" labels={doc.labels} editable={editable} onChange={onChange} />
                </h1>
                <MetaFields doc={doc} editable={editable} onChange={onChange} compact />
              </div>
            </div>
            <div className="if-hr-project">
              <div className="if-hr-project-cell if-hr-project-cell--main">
                <div className="if-hr-kicker">
                  <LabelText labelKey="project" labels={doc.labels} editable={editable} onChange={onChange} />
                </div>
                <div className="if-hr-project-value">
                  {canEdit ? (
                    <Field
                      value={doc.projectName}
                      onChange={(next) => onChange?.((d) => ({ ...d, projectName: next }), 'projectName')}
                      ariaLabel="Project name"
                      placeholder="Project or retainer name"
                      maxLength={160}
                      skipTab
                    />
                  ) : (
                    <span>{doc.projectName || '—'}</span>
                  )}
                </div>
              </div>
              <div className="if-hr-project-cell">
                <div className="if-hr-kicker">
                  <LabelText labelKey="period" labels={doc.labels} editable={editable} onChange={onChange} />
                </div>
                <div className="if-hr-project-value">
                  {canEdit ? (
                    <Field
                      value={doc.billingPeriod}
                      onChange={(next) => onChange?.((d) => ({ ...d, billingPeriod: next }), 'billingPeriod')}
                      ariaLabel="Billing period"
                      placeholder="1 Dec to 15 Dec"
                      maxLength={120}
                      skipTab
                    />
                  ) : (
                    <span>{doc.billingPeriod || '—'}</span>
                  )}
                </div>
              </div>
            </div>
          </header>
          <div className="if-hr-parties">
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
          <div className="if-tail if-hr-tail">
            <div className="if-hr-summary">
              <div className="if-hr-side">
                <NotesBlock doc={doc} editable={editable} onChange={onChange} />
                <PaymentBlock doc={doc} template={template} totals={totals} editable={editable} onChange={onChange} />
              </div>
              <TotalsPanel
                doc={doc}
                template={template}
                totals={totals}
                editable={editable}
                onChange={onChange}
                className="if-hr-totals"
              />
            </div>
            <SignatureBlock
              doc={doc}
              editable={editable}
              onChange={onChange}
              allowEdit={template.supports.signature}
              className="if-hr-sign"
            />
          </div>
        ) : null}
      </div>

      <PageFooter doc={doc} editable={editable} onChange={onChange} pageIndex={pageIndex} pageCount={pageCount} />
    </div>
  );
}
