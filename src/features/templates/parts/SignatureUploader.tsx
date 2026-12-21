'use client';

import { useRef, useState, type DragEvent } from 'react';
import { PenLine, X } from 'lucide-react';
import { readImageFile } from '@/lib/imageFile';

export interface SignatureUploaderProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
}

export function SignatureUploader({ value, onChange }: SignatureUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const result = await readImageFile(file);
    if (result.ok && result.dataUrl) {
      setError(null);
      onChange(result.dataUrl);
    } else {
      setError(result.error ?? 'The signature could not be read.');
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    void handleFile(event.dataTransfer.files[0]);
  };

  return (
    <div className="if-upload if-sign-upload" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="if-upload-input"
        aria-label="Upload signature"
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {value ? (
        <div className="if-sign-edit">
          <button type="button" className="if-upload-preview" onClick={() => inputRef.current?.click()} title="Click to replace the signature">
            <img src={value} alt="Signature" className="if-sign-img" draggable={false} />
          </button>
          <button
            type="button"
            className="if-upload-remove"
            onClick={() => onChange(null)}
            aria-label="Remove signature"
            title="Remove signature"
          >
            <X size={12} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      ) : (
        <button type="button" className="if-upload-add if-upload-add--sign" onClick={() => inputRef.current?.click()}>
          <PenLine size={13} strokeWidth={1.5} aria-hidden />
          <span>Add signature</span>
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
