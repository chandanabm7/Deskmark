'use client';

import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';

export interface FieldProps {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
  maxLength?: number;
  inputMode?: 'text' | 'decimal' | 'numeric' | 'email' | 'tel';
  uppercase?: boolean;
  /** Part of the items table: Tab moves between cells and Enter moves or adds a row. */
  tableField?: boolean;
  isLastCell?: boolean;
  onEnterLast?: () => void;
  /** Labels are clickable but skipped by Tab so typing flows through the real data. */
  skipTab?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  style?: CSSProperties;
}

/**
 * A borderless, auto-growing field that is typeset exactly like the printed text.
 * When the printed font is smaller than 16px, the control keeps a 16px computed size
 * and is scaled down with a transform. This stops iOS auto-zoom and keeps WYSIWYG.
 */
export function Field({
  value,
  onChange,
  ariaLabel,
  placeholder,
  multiline = false,
  className,
  maxLength,
  inputMode = 'text',
  uppercase = false,
  tableField = false,
  isLastCell = false,
  onEnterLast,
  skipTab = false,
  onFocus,
  onBlur,
  style,
}: FieldProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const controlRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const control = controlRef.current;
    if (!wrap || !control) return;

    const resize = () => {
      if (!wrap.isConnected || !control.isConnected) return;
      const cs = window.getComputedStyle(wrap);
      const fontSize = Number.parseFloat(cs.fontSize) || 16;
      const lineHeight = cs.lineHeight === 'normal' ? fontSize * 1.3 : Number.parseFloat(cs.lineHeight) || fontSize * 1.3;
      const scaled = fontSize < 15.995;
      const z = scaled ? fontSize / 16 : 1;

      wrap.classList.toggle('is-scaled', scaled);
      wrap.style.setProperty('--if-z', String(z));
      wrap.style.setProperty('--if-lh', `${lineHeight}px`);

      control.style.fontSize = scaled ? '16px' : '';
      control.style.lineHeight = scaled ? `${lineHeight / z}px` : '';

      if (multiline) {
        control.style.height = 'auto';
        const scrollHeight = control.scrollHeight;
        control.style.height = scaled ? `${scrollHeight}px` : `${scrollHeight}px`;
        wrap.style.height = `${Math.max(lineHeight, scrollHeight * z)}px`;
      } else {
        wrap.style.height = `${lineHeight}px`;
        control.style.height = `${lineHeight / z}px`;
      }
    };

    resize();
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) resize();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [value, multiline, className]);

  const focusSibling = (direction: 1 | -1): boolean => {
    const control = controlRef.current;
    if (!control) return false;
    const page = control.closest('.if-page');
    if (!page) return false;
    const controls = Array.from(page.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-table-field]'));
    const index = controls.indexOf(control as HTMLInputElement | HTMLTextAreaElement);
    const next = controls[index + direction];
    if (!next) return false;
    next.focus();
    return true;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!tableField) return;
    if (event.key === 'Tab') {
      const moved = focusSibling(event.shiftKey ? -1 : 1);
      if (moved) event.preventDefault();
      return;
    }
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (isLastCell) {
        if (event.shiftKey) focusSibling(-1);
        else onEnterLast?.();
      } else {
        focusSibling(1);
      }
    }
  };

  const sharedProps = {
    ref: controlRef as never,
    value,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value),
    onKeyDown: handleKeyDown,
    onFocus,
    onBlur,
    placeholder,
    maxLength,
    'aria-label': ariaLabel,
    'data-table-field': tableField ? '' : undefined,
    tabIndex: skipTab ? -1 : undefined,
    autoComplete: 'off' as const,
    autoCorrect: 'off' as const,
    autoCapitalize: 'off' as const,
    spellCheck: false,
    className: cn('if-field if-field-control', uppercase && 'if-uppercase'),
  };

  return (
    <span className={cn('if-field-shell', className)} style={style}>
      <span ref={wrapRef} className="if-field-wrap">
        {multiline ? (
          <textarea {...sharedProps} rows={1} />
        ) : (
          <input {...sharedProps} type="text" inputMode={inputMode} enterKeyHint={tableField ? 'next' : undefined} />
        )}
      </span>
    </span>
  );
}
