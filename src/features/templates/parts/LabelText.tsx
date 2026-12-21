import type { DocumentLabels, InvoiceDoc, LabelKey } from '@/types/document';
import type { DocChangeHandler } from '../editTypes';
import { Field } from './Field';

export interface LabelTextProps {
  labelKey: LabelKey;
  labels: DocumentLabels;
  editable: boolean;
  onChange?: DocChangeHandler;
  className?: string;
  as?: 'span' | 'div';
}

/** A printed label. In edit mode it can also be renamed in place. */
export function LabelText({ labelKey, labels, editable, onChange, className }: LabelTextProps) {
  const value = labels[labelKey];
  if (editable && onChange) {
    return (
      <Field
        value={value}
        onChange={(next) =>
          onChange((doc: InvoiceDoc) => ({ ...doc, labels: { ...doc.labels, [labelKey]: next } }), `label.${labelKey}`)
        }
        ariaLabel={`Label: ${value || labelKey}`}
        className={className}
        maxLength={48}
        skipTab
      />
    );
  }
  return <span className={className}>{value}</span>;
}
