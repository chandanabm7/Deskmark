import QRCode from 'qrcode';

export interface QrPath {
  viewBoxSize: number;
  path: string;
}

/** Synchronous QR module path for the vector QR printed on the paper. */
export function buildQrPath(text: string, marginModules = 2): QrPath {
  const clean = text.trim();
  if (!clean) return { viewBoxSize: 1, path: '' };
  try {
    const qr = QRCode.create(clean, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const parts: string[] = [];
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (data[row * size + col]) parts.push(`M${col + marginModules} ${row + marginModules}h1v1h-1z`);
      }
    }
    return { viewBoxSize: size + marginModules * 2, path: parts.join('') };
  } catch {
    return { viewBoxSize: 1, path: '' };
  }
}

/** PNG buffer for email CID attachments and client-side previews. */
export async function qrPngBuffer(text: string, width = 420): Promise<Buffer> {
  return QRCode.toBuffer(text, {
    type: 'png',
    width,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#101828', light: '#FFFFFF' },
  });
}

export async function qrDataUrl(text: string, width = 420): Promise<string> {
  return QRCode.toDataURL(text, {
    type: 'image/png',
    width,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#101828', light: '#FFFFFF' },
  });
}
