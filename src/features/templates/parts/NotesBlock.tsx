import type { InvoiceDoc } from '@/types/document';
import type { DocChangeHandler } from '../editTypes';
import { Field } from './Field';
import { LabelText } from './LabelText';

export interface NotesBlockProps {
  doc: InvoiceDoc;
  editable: boolean;
  onChange?: DocChangeHandler;
  className?: string;
}

/** Notes and terms. Empty blocks show placeholders only while editing. */
export function NotesBlock({ doc, editable, onChange, className }: NotesBlockProps) {
  const canEdit = editable && Boolean(onChange);
  const showNotes = canEdit || Boolean(doc.notes.trim());
  const showTerms = canEdit || Boolean(doc.terms.trim());
  if (!showNotes && !showTerms) return null;

  return (
    <div className={`if-notes ${className ?? ''}`}>
      {showNotes ? (
        <div className="if-note-block">
          <div className="if-section-title">
            <LabelText labelKey="notes" labels={doc.labels} editable={editable} onChange={onChange} />
          </div>
          {canEdit ? (
            <Field
              value={doc.notes}
              onChange={(v) => onChange?.((d) => ({ ...d, notes: v }), 'notes')}
              ariaLabel="Notes"
              placeholder="Add a note for the client"
              multiline
              maxLength={1200}
              skipTab
            />
          ) : (
            <p className="if-text">{doc.notes}</p>
          )}
        </div>
      ) : null}
      {showTerms ? (
        <div className="if-note-block">
          <div className="if-section-title">
            <LabelText labelKey="terms" labels={doc.labels} editable={editable} onChange={onChange} />
          </div>
          {canEdit ? (
            <Field
              value={doc.terms}
              onChange={(v) => onChange?.((d) => ({ ...d, terms: v }), 'terms')}
              ariaLabel="Terms"
              placeholder="Add payment terms"
              multiline
              maxLength={1200}
              skipTab
            />
          ) : (
            <p className="if-text">{doc.terms}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
