import type { InvoiceDoc } from '@/types/document';
import { formatDocumentNumber } from '@/lib/numbering';
import { formatDate } from '@/lib/dates';
import type { DocChangeHandler } from '../editTypes';
import { DateField } from './DateField';
import { Field } from './Field';
import { LabelText } from './LabelText';

export interface MetaFieldsProps {
  doc: InvoiceDoc;
  editable: boolean;
  onChange?: DocChangeHandler;
  className?: string;
  /** Hide labels when the layout already shows them elsewhere. */
  showLabels?: boolean;
  compact?: boolean;
  skipDateTab?: boolean;
}

/** Document number, issue date and due date (or validity date on a quote). */
export function MetaFields({ doc, editable, onChange, className, showLabels = true, compact = false, skipDateTab }: MetaFieldsProps) {
  const canEdit = editable && Boolean(onChange);
  const rows: Array<{ key: 'number' | 'issueDate' | 'dueDate'; labelKey: 'number' | 'issueDate' | 'dueDate' }> = [
    { key: 'number', labelKey: 'number' },
    { key: 'issueDate', labelKey: 'issueDate' },
    { key: 'dueDate', labelKey: doc.type === 'quote' ? 'dueDate' : 'dueDate' },
  ];
  const numberLabel = doc.type === 'quote' && doc.labels.number === 'Invoice no.' ? 'Quote no.' : doc.labels.number;

  return (
    <div className={`if-meta ${compact ? 'if-meta--compact' : ''} ${className ?? ''}`}>
      {rows.map((row) => (
        <div className="if-meta-row" key={row.key}>
          {showLabels ? (
            <span className="if-meta-label">
              {row.key === 'number' && doc.type === 'quote' && doc.labels.number === 'Invoice no.' ? (
                numberLabel
              ) : (
                <LabelText labelKey={row.labelKey} labels={doc.labels} editable={editable} onChange={onChange} />
              )}
            </span>
          ) : null}
          <span className="if-meta-value">
            {row.key === 'number' ? (
              canEdit ? (
                <Field
                  value={doc.number}
                  onChange={(next) => onChange?.((d) => ({ ...d, number: next.slice(0, 40) }), 'number')}
                  onBlur={() => {
                    if (!doc.number.trim()) onChange?.((d) => ({ ...d, number: formatDocumentNumber(d.type, 1) }), 'number');
                  }}
                  ariaLabel="Document number"
                  placeholder="INV-0001"
                  maxLength={40}
                  skipTab
                />
              ) : (
                <span className="if-tnum">{doc.number}</span>
              )
            ) : canEdit ? (
              <DateField
                value={row.key === 'issueDate' ? doc.issueDate : doc.dueDate}
                dateFormat={doc.dateFormat}
                onValueChange={(iso) =>
                  onChange?.((d) => ({ ...d, [row.key]: iso }), row.key === 'issueDate' ? 'issueDate' : 'dueDate')
                }
                ariaLabel={row.key === 'issueDate' ? 'Issue date' : doc.type === 'quote' ? 'Validity date' : 'Due date'}
                skipTab={skipDateTab}
              />
            ) : (
              <span className="if-tnum">{formatDate(row.key === 'issueDate' ? doc.issueDate : doc.dueDate, doc.dateFormat)}</span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}
