'use client';

import { useEffect, useRef, useState } from 'react';
import type { DateFormat } from '@/types/document';
import { formatDate, isValidIsoDate } from '@/lib/dates';
import { Field } from './Field';

export interface DateFieldProps {
  value: string;
  dateFormat: DateFormat;
  onValueChange: (iso: string) => void;
  ariaLabel: string;
  className?: string;
  skipTab?: boolean;
  placeholder?: string;
}

/**
 * Shows the printed date at rest. On focus it switches to YYYY-MM-DD so the person
 * can type a date without fighting the display format.
 */
export function DateField({ value, dateFormat, onValueChange, ariaLabel, className, skipTab, placeholder }: DateFieldProps) {
  const [raw, setRaw] = useState(() => formatDate(value, dateFormat));
  const [editing, setEditing] = useState(false);
  const rawRef = useRef(raw);
  const lastRef = useRef(value);
  const emittedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!editing) {
      const display = formatDate(value, dateFormat);
      setRaw(display);
      rawRef.current = display;
      lastRef.current = value;
      emittedRef.current = null;
    } else if (value !== lastRef.current) {
      if (emittedRef.current === value) {
        lastRef.current = value;
      } else {
        setRaw(value);
        rawRef.current = value;
        lastRef.current = value;
        emittedRef.current = null;
      }
    }
  }, [value, editing, dateFormat]);

  return (
    <Field
      value={raw}
      onChange={(next) => {
        const clean = next.slice(0, 10);
        setRaw(clean);
        rawRef.current = clean;
        if (isValidIsoDate(clean)) {
          emittedRef.current = clean;
          onValueChange(clean);
        }
      }}
      onFocus={() => {
        setEditing(true);
        setRaw(value);
        rawRef.current = value;
        lastRef.current = value;
        emittedRef.current = null;
      }}
      onBlur={() => {
        setEditing(false);
        const display = formatDate(value, dateFormat);
        setRaw(display);
        rawRef.current = display;
      }}
      ariaLabel={ariaLabel}
      className={className}
      placeholder={placeholder ?? 'YYYY-MM-DD'}
      maxLength={10}
      inputMode="numeric"
      skipTab={skipTab}
    />
  );
}
