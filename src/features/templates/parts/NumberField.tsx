'use client';

import { useEffect, useRef, useState } from 'react';
import {
  formatPercent,
  formatPlainAmount,
  formatPlainPercent,
  formatPlainQuantity,
  formatQuantity,
  formatNumber,
  parseAmountToPaise,
  parsePercent,
  parseQuantity,
} from '@/lib/money';
import type { Currency } from '@/types/document';
import { Field } from './Field';

type NumberKind = 'currency' | 'quantity' | 'percent';

export interface NumberFieldProps {
  value: number;
  kind: NumberKind;
  currency?: Currency;
  onValueChange: (value: number) => void;
  ariaLabel: string;
  className?: string;
  tableField?: boolean;
  isLastCell?: boolean;
  onEnterLast?: () => void;
  skipTab?: boolean;
  placeholder?: string;
}

function formatDisplay(value: number, kind: NumberKind, currency: Currency): string {
  if (kind === 'currency') return formatNumber(value, currency);
  if (kind === 'quantity') return formatQuantity(value);
  return formatPercent(value);
}

function formatPlain(value: number, kind: NumberKind): string {
  if (kind === 'currency') return formatPlainAmount(value);
  if (kind === 'quantity') return formatPlainQuantity(value);
  return formatPlainPercent(value);
}

function parsePlain(raw: string, kind: NumberKind): number | null {
  if (kind === 'currency') return parseAmountToPaise(raw);
  if (kind === 'quantity') return parseQuantity(raw);
  return parsePercent(raw);
}

/** Number cell that shows the grouped printed value at rest and plain digits while editing. */
export function NumberField({
  value,
  kind,
  currency = 'INR',
  onValueChange,
  ariaLabel,
  className,
  tableField,
  isLastCell,
  onEnterLast,
  skipTab,
  placeholder,
}: NumberFieldProps) {
  const [raw, setRaw] = useState(() => formatDisplay(value, kind, currency));
  const [editing, setEditing] = useState(false);
  const rawRef = useRef(raw);
  const lastValueRef = useRef(value);
  const emittedRef = useRef<number | null>(null);

  useEffect(() => {
    if (!editing) {
      setRaw(formatDisplay(value, kind, currency));
      rawRef.current = formatDisplay(value, kind, currency);
      lastValueRef.current = value;
      emittedRef.current = null;
      return;
    }
    if (value !== lastValueRef.current) {
      if (emittedRef.current === value) {
        lastValueRef.current = value;
      } else {
        // Undo, redo or a template change replaced the value while typing.
        const display = formatDisplay(value, kind, currency);
        setRaw(display);
        rawRef.current = display;
        lastValueRef.current = value;
        emittedRef.current = null;
      }
    }
  }, [value, editing, kind, currency]);

  const handleFocus = () => {
    const plain = formatPlain(value, kind);
    setEditing(true);
    setRaw(plain);
    rawRef.current = plain;
    lastValueRef.current = value;
    emittedRef.current = null;
  };

  const handleChange = (next: string) => {
    if (next === '') {
      setRaw('');
      rawRef.current = '';
      emittedRef.current = 0;
      onValueChange(0);
      return;
    }
    const parsed = parsePlain(next, kind);
    if (parsed === null) return;
    setRaw(next);
    rawRef.current = next;
    emittedRef.current = parsed;
    onValueChange(parsed);
  };

  const handleBlur = () => {
    setEditing(false);
    const parsed = parsePlain(rawRef.current, kind);
    const display = formatDisplay(parsed ?? 0, kind, currency);
    setRaw(display);
    rawRef.current = display;
  };

  return (
    <Field
      value={raw}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      ariaLabel={ariaLabel}
      className={className}
      inputMode="decimal"
      tableField={tableField}
      isLastCell={isLastCell}
      onEnterLast={onEnterLast}
      skipTab={skipTab}
      placeholder={placeholder}
    />
  );
}
