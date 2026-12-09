// Quick PWA icon generator using Canvas
const fs = require('fs');
const { createCanvas } = require('canvas');

const sizes = [192, 512];
const bgColor = '#3d8b6a';
const fgColor = '#ffffff';

for (const size of sizes) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  // Background rounded rect
  const radius = size * 0.1875; // 96/512 ratio
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, radius);
  ctx.fill();
  
  // Center circle
  ctx.fillStyle = fgColor;
  ctx.beginPath();
  ctx.arc(size/2, size/2, size * 0.265, 0, Math.PI * 2);
  ctx.fill();
  
  // Inner circle (negative space)
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(size/2, size/2, size * 0.18, 0, Math.PI * 2);
  ctx.fill();
  
  // Center dot
  ctx.fillStyle = fgColor;
  ctx.beginPath();
  ctx.arc(size/2, size/2, size * 0.09, 0, Math.PI * 2);
  ctx.fill();
  
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(`public/pwa-${size}x${size}.png`, buffer);
  console.log(`Generated pwa-${size}x${size}.png`);
}

console.log('Done!');