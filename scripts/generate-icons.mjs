import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve('public/icons');
fs.mkdirSync(outDir, { recursive: true });

// CRC32 helper for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, min = 0, max = 255) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function sdRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
}

function blendPixel(r0, g0, b0, r1, g1, b1, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return [r0 + (r1 - r0) * a, g0 + (g1 - g0) * a, b0 + (b1 - b0) * a];
}

function renderFolioIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const half = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Normalized coordinates [-1, 1]
      const nx = (x + 0.5 - half) / half;
      const ny = (y + 0.5 - half) / half;

      // Deep obsidian base #070709
      let r = 7;
      let g = 7;
      let b = 9;

      // Top-right burnt orange ambient orb
      const dOrb1 = Math.hypot(nx - 0.55, ny + 0.55);
      const glow1 = Math.max(0, 1 - dOrb1 / 1.25);
      [r, g, b] = blendPixel(r, g, b, 255, 107, 0, glow1 * glow1 * 0.34);

      // Bottom-left warm amber orb
      const dOrb2 = Math.hypot(nx + 0.55, ny - 0.55);
      const glow2 = Math.max(0, 1 - dOrb2 / 1.2);
      [r, g, b] = blendPixel(r, g, b, 255, 149, 0, glow2 * glow2 * 0.2);

      // Frosted smoked card in center
      const cardDist = sdRoundedBox(nx, ny, 0.62, 0.62, 0.22);
      if (cardDist <= 0.015) {
        const cardAlpha = cardDist < 0 ? 1 : Math.max(0, 1 - cardDist / 0.015);
        // Smoked glass fill #16161A + subtle orange inner glow
        const centerGlow = Math.max(0, 1 - Math.hypot(nx, ny) / 0.85);
        const cr = 24 + centerGlow * 28;
        const cg = 22 + centerGlow * 12;
        const cb = 28;
        [r, g, b] = blendPixel(r, g, b, cr, cg, cb, cardAlpha * 0.86);

        // Specular border highlight on top/left, orange rim
        if (cardDist > -0.024 && cardDist <= 0.006) {
          const rimStrength = nx + ny < 0 ? 0.55 : 0.22;
          [r, g, b] = blendPixel(r, g, b, 255, 140, 50, rimStrength * cardAlpha);
        }
      }

      // Bold glowing "F" monogram built from three rounded rects
      // Vertical stem
      const stem = sdRoundedBox(nx + 0.16, ny, 0.085, 0.34, 0.045);
      // Top crossbar
      const topBar = sdRoundedBox(nx - 0.03, ny + 0.255, 0.24, 0.082, 0.042);
      // Middle crossbar
      const midBar = sdRoundedBox(nx - 0.005, ny + 0.01, 0.195, 0.075, 0.04);

      const fDist = Math.min(stem, topBar, midBar);

      // Soft orange aura behind F
      if (fDist < 0.22) {
        const aura = Math.max(0, 1 - Math.max(0, fDist) / 0.22);
        [r, g, b] = blendPixel(r, g, b, 255, 107, 0, aura * aura * 0.42);
      }

      // Solid gradient F (#FF6B00 -> #FF9500)
      if (fDist <= 0.012) {
        const aa = fDist <= 0 ? 1 : Math.max(0, 1 - fDist / 0.012);
        const gradT = Math.max(0, Math.min(1, (nx + 0.3 + (ny + 0.35)) / 1.1));
        const fr = 255;
        const fg = 107 + gradT * 48;
        const fb = 0 + gradT * 10;
        [r, g, b] = blendPixel(r, g, b, fr, fg, fb, aa);
      }

      const idx = (y * size + x) * 4;
      buf[idx] = clamp(r);
      buf[idx + 1] = clamp(g);
      buf[idx + 2] = clamp(b);
      buf[idx + 3] = 255;
    }
  }

  return encodePng(size, size, buf);
}

const targets = [
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
  { file: 'apple-touch-icon.png', size: 180 },
];

for (const t of targets) {
  const png = renderFolioIcon(t.size);
  fs.writeFileSync(path.join(outDir, t.file), png);
  console.log(`Generated ${t.file} (${t.size}x${t.size}, ${png.length} bytes)`);
}
