// Creates the PNG app icons and the 1200x630 Open Graph image.
import { createCanvas } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('public', { recursive: true });

function drawMark(ctx, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#2D3BE0';
  ctx.beginPath();
  ctx.roundRect(0, 0, 64, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(17, 12, 30, 40);
  ctx.fillStyle = '#2D3BE0';
  ctx.fillRect(23, 21, 18, 3);
  ctx.fillStyle = '#98A2B3';
  ctx.fillRect(23, 29, 18, 2);
  ctx.fillRect(23, 35, 12, 2);
  ctx.fillStyle = '#101828';
  ctx.fillRect(23, 43, 8, 3);
  ctx.fillRect(35, 43, 6, 3);
  ctx.restore();
}

function icon(size, radiusRatio = 0) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  if (radiusRatio > 0) {
    ctx.fillStyle = '#2D3BE0';
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, size * radiusRatio);
    ctx.fill();
    drawMark(ctx, 0, 0, size);
    // Redraw the mark with transparent background baked into the square.
    const inner = size / 64;
    drawMark(ctx, 0, 0, size);
    void inner;
  } else {
    drawMark(ctx, 0, 0, size);
  }
  return canvas.toBuffer('image/png');
}

// Solid blue square with the white paper mark inside, for maskable icons.
function solidIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2D3BE0';
  ctx.fillRect(0, 0, size, size);
  const pad = size * 0.14;
  const s = (size - pad * 2) / 64;
  ctx.save();
  ctx.translate(pad, pad);
  ctx.scale(s, s);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(17, 12, 30, 40);
  ctx.fillStyle = '#2D3BE0';
  ctx.fillRect(23, 21, 18, 3);
  ctx.fillStyle = '#98A2B3';
  ctx.fillRect(23, 29, 18, 2);
  ctx.fillRect(23, 35, 12, 2);
  ctx.fillStyle = '#101828';
  ctx.fillRect(23, 43, 8, 3);
  ctx.fillRect(35, 43, 6, 3);
  ctx.restore();
  return canvas.toBuffer('image/png');
}

writeFileSync('public/icon-192.png', solidIcon(192));
writeFileSync('public/icon-512.png', solidIcon(512));
writeFileSync('public/apple-touch-icon.png', solidIcon(180));

// 1200x630 Open Graph image
const og = createCanvas(1200, 630);
const ctx = og.getContext('2d');
ctx.fillStyle = '#E4E8EF';
ctx.fillRect(0, 0, 1200, 630);
// desk grid
ctx.strokeStyle = 'rgba(16, 24, 40, 0.055)';
ctx.lineWidth = 1;
for (let x = 0; x <= 1200; x += 24) {
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, 630);
  ctx.stroke();
}
for (let y = 0; y <= 630; y += 24) {
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(1200, y);
  ctx.stroke();
}
// paper
ctx.save();
ctx.shadowColor = 'rgba(16, 24, 40, 0.26)';
ctx.shadowBlur = 44;
ctx.shadowOffsetY = 20;
ctx.fillStyle = '#FFFFFF';
ctx.fillRect(690, 62, 420, 506);
ctx.restore();
// paper content
ctx.fillStyle = '#2D3BE0';
ctx.fillRect(722, 98, 46, 6);
ctx.fillStyle = '#101828';
ctx.font = 'bold 34px sans-serif';
ctx.fillText('INVOICE', 722, 160);
ctx.fillStyle = '#475467';
ctx.font = '16px sans-serif';
ctx.fillText('INV-0042', 980, 152);
ctx.fillStyle = '#101828';
ctx.font = 'bold 20px sans-serif';
ctx.fillText('Acme Studio', 722, 214);
ctx.fillStyle = '#475467';
ctx.font = '14px sans-serif';
ctx.fillText('Billed to Nimbus Foods Pvt Ltd', 722, 240);
ctx.fillStyle = '#F4F6FA';
ctx.fillRect(722, 262, 356, 70);
ctx.fillStyle = '#475467';
ctx.font = '11px sans-serif';
ctx.fillText('AMOUNT DUE', 738, 284);
ctx.fillStyle = '#101828';
ctx.font = 'bold 28px sans-serif';
ctx.fillText('Rs 11,800.00', 738, 316);
ctx.fillStyle = '#D0D5DD';
ctx.fillRect(722, 356, 356, 1);
ctx.fillStyle = '#475467';
ctx.font = '13px sans-serif';
ctx.fillText('Brand identity design', 722, 384);
ctx.fillText('Rs 7,500.00', 990, 384);
ctx.fillStyle = '#D0D5DD';
ctx.fillRect(722, 398, 356, 1);
ctx.fillStyle = '#475467';
ctx.fillText('Social launch kit, eight posts', 722, 426);
ctx.fillText('Rs 2,500.00', 990, 426);
ctx.fillStyle = '#D0D5DD';
ctx.fillRect(722, 440, 356, 1);
ctx.fillStyle = '#101828';
ctx.font = 'bold 18px sans-serif';
ctx.fillText('Total', 722, 480);
ctx.fillText('Rs 11,800.00', 974, 480);
ctx.fillStyle = '#98A2B3';
ctx.font = '12px sans-serif';
ctx.fillText('Page 1 of 1', 990, 544);

// Left brand block
drawMark(ctx, 84, 128, 72);
ctx.fillStyle = '#101828';
ctx.font = 'bold 64px sans-serif';
ctx.fillText('InvoiceFlow', 84, 292);
ctx.fillStyle = '#475467';
ctx.font = '25px sans-serif';
ctx.fillText('Invoices and quotes that', 84, 352);
ctx.fillText('feel like paper.', 84, 388);
ctx.fillStyle = '#2D3BE0';
ctx.font = 'bold 17px sans-serif';
ctx.fillText('Type on the page. Download the PDF. Email it.', 84, 468);
ctx.fillStyle = '#475467';
ctx.font = '15px sans-serif';
ctx.fillText('16 templates · GST split · UPI QR', 84, 500);

writeFileSync('public/og.png', og.toBuffer('image/png'));
console.log('Brand assets written to public/.');
