'use client';

import { useRef, useState, type DragEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { readImageFile } from '@/lib/imageFile';
import { cn } from '@/lib/cn';

export interface LogoUploaderProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  compact?: boolean;
}

/** Click or drop a logo. The preview appears at once in the exact paper position. */
export function LogoUploader({ value, onChange, compact = false }: LogoUploaderProps) {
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
      setError(result.error ?? 'The image could not be read.');
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files[0]);
  };

  return (
    <div
      className={cn('if-upload if-logo-upload', compact && 'if-upload--compact', dragging && 'is-dragging')}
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
        className="if-upload-input"
        aria-label="Upload logo"
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {value ? (
        <div className="if-logo-edit">
          <button type="button" className="if-upload-preview" onClick={() => inputRef.current?.click()} title="Click to replace the logo">
            <img src={value} alt="Business logo" className="if-logo-img" draggable={false} />
          </button>
          <button
            type="button"
            className="if-upload-remove"
            onClick={() => onChange(null)}
            aria-label="Remove logo"
            title="Remove logo"
          >
            <X size={12} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      ) : (
        <button type="button" className="if-upload-add" onClick={() => inputRef.current?.click()}>
          <ImagePlus size={14} strokeWidth={1.5} aria-hidden />
          <span>Add logo</span>
        </button>
      )}
      {error ? (
        <span className="if-upload-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
