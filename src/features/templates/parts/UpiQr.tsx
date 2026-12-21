import { buildQrPath } from '@/lib/qr';

export interface UpiQrProps {
  payload: string;
  label?: string;
  className?: string;
}

/** Vector QR built from real modules. It prints and renders in PDF as vector shapes. */
export function UpiQr({ payload, label = 'UPI payment QR code', className }: UpiQrProps) {
  const { viewBoxSize, path } = buildQrPath(payload);
  return (
    <svg
      className={className}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
      <path d={path} fill="#101828" />
    </svg>
  );
}
