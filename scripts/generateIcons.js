/**
 * Gera os ícones PWA da ARIA (192x192 e 512x512).
 * Requer: npm install canvas
 * Executar: node scripts/generateIcons.js
 */

const { createCanvas } = require('canvas');
const fs               = require('fs');
const path             = require('path');

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx    = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#07071a';
  ctx.fillRect(0, 0, size, size);

  // Rounded corners (via clip)
  const radius = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.clip();

  // Background fill (after clip)
  ctx.fillStyle = '#07071a';
  ctx.fillRect(0, 0, size, size);

  // Gradient circle
  const cx      = size / 2;
  const cy      = size / 2;
  const r       = size * 0.38;
  const grad    = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, '#8b5cf6');
  grad.addColorStop(1, '#22d3ee');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Brain emoji
  ctx.font      = `${size * 0.38}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🧠', cx, cy + size * 0.02);

  return canvas.toBuffer('image/png');
}

const publicDir = path.join(__dirname, '..', 'public');

[192, 512].forEach(size => {
  const buf  = generateIcon(size);
  const file = path.join(publicDir, `icon-${size}.png`);
  fs.writeFileSync(file, buf);
  console.log(`✅ Gerado: icon-${size}.png`);
});
