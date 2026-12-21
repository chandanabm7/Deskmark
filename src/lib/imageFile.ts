export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;
export const MAX_IMAGE_BYTES = 1_200_000;

export interface ReadImageResult {
  ok: boolean;
  dataUrl?: string;
  error?: string;
}

/** Read a logo or signature file into a data URL. Immediate, crop-free preview. */
export function readImageFile(file: File): Promise<ReadImageResult> {
  return new Promise((resolve) => {
    if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      resolve({ ok: false, error: 'Use a PNG, JPG, WebP or GIF image.' });
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      resolve({ ok: false, error: 'The image is larger than 1.2 MB. Choose a smaller file.' });
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => resolve({ ok: false, error: 'The image could not be read. Try another file.' });
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        resolve({ ok: true, dataUrl: reader.result });
      } else {
        resolve({ ok: false, error: 'The image could not be read. Try another file.' });
      }
    };
    reader.readAsDataURL(file);
  });
}
