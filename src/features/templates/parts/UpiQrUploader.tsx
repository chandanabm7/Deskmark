'use client';

import { useRef, useState, type DragEvent } from 'react';
import { QrCode, X } from 'lucide-react';
import { readImageFile } from '@/lib/imageFile';
import { cn } from '@/lib/cn';

export interface UpiQrUploaderProps {
  value: string | null | undefined;
  onChange: (dataUrl: string | null) => void;
  compact?: boolean;
}

/** Optional upload for a custom UPI / merchant QR screenshot (PhonePe, GPay, Paytm, etc.). */
export function UpiQrUploader({ value, onChange, compact = false }: UpiQrUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const result = await readImageFile(file);
    if (result.ok && result.dataUrl) {
      setError(null);
      onChange(result.dataUrl);
    } else {
      setError(result.error ?? 'The QR image could not be read.');
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files[0]);
  };

  return (
    <div
      className={cn(
        'rounded-control border border-dashed p-3 transition-colors duration-fast',
        dragging ? 'border-ultramarine bg-ultramarine-soft' : 'border-hairline bg-panel-muted',
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        aria-label="Upload custom UPI QR image"
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {value ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="shrink-0 overflow-hidden rounded-[4px] border border-hairline bg-white p-1"
            onClick={() => inputRef.current?.click()}
            title="Click to replace QR image"
          >
            <img src={value} alt="Custom UPI QR" className={cn('object-contain', compact ? 'h-14 w-14' : 'h-16 w-16')} draggable={false} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-ink">Custom QR image active</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
              Prints instead of the auto-generated QR. Remove it to switch back to your UPI ID QR.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button type="button" className="btn-secondary btn-sm min-h-8 px-2.5 text-xs" onClick={() => inputRef.current?.click()}>
                Replace
              </button>
              <button type="button" className="btn-ghost btn-sm min-h-8 px-2 text-xs text-overdue" onClick={() => onChange(null)}>
                <X size={13} strokeWidth={1.5} aria-hidden />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink">Have a PhonePe, GPay, or Paytm QR screenshot?</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">Upload it here to print your exact merchant QR image.</p>
          </div>
          <button type="button" className="btn-secondary btn-sm shrink-0" onClick={() => inputRef.current?.click()}>
            <QrCode size={14} strokeWidth={1.5} aria-hidden />
            Upload QR
          </button>
        </div>
      )}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
