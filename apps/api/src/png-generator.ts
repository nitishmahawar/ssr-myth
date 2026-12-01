import { deflateSync } from 'node:zlib';

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (buf: Buffer): number => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
};

const makeChunk = (type: string, data: Buffer): Buffer => {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
};

const hexToRgb = (hex: string): RgbColor => {
  const cleaned = hex.replace('#', '');
  const num = Number.parseInt(cleaned, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
};

const mixColor = (a: RgbColor, b: RgbColor, t: number): RgbColor => ({
  r: Math.round(a.r + (b.r - a.r) * t),
  g: Math.round(a.g + (b.g - a.g) * t),
  b: Math.round(a.b + (b.b - a.b) * t),
});

const CATEGORY_PALETTES: Record<string, [string, string, string]> = {
  audio: ['#0f172a', '#2563eb', '#93c5fd'],
  wearables: ['#1e1b4b', '#7c3aed', '#c4b5fd'],
  computing: ['#0f172a', '#0ea5e9', '#bae6fd'],
  photography: ['#18181b', '#f59e0b', '#fde68a'],
  'home-tech': ['#064e3b', '#10b981', '#a7f3d0'],
  accessories: ['#3f3f46', '#ec4899', '#fbcfe8'],
};

const imageCache = new Map<string, Buffer>();

const encodeRgbPng = (width: number, height: number, rawScanlines: Buffer): Buffer => {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB color type
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const compressed = deflateSync(rawScanlines, { level: 6 });

  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
};

export const generateProductPng = (productIndex: number, categorySlug: string): Buffer => {
  const cacheKey = `product-${productIndex}-${categorySlug}`;
  const cached = imageCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const width = 640;
  const height = 480;
  const palette = CATEGORY_PALETTES[categorySlug] ?? CATEGORY_PALETTES.audio;
  const baseDark = hexToRgb(palette[0]);
  const accent = hexToRgb(palette[1]);
  const highlight = hexToRgb(palette[2]);

  const variant = productIndex % 5;
  const centerX = width * (0.42 + (variant * 0.04));
  const centerY = height * 0.48;
  const outerRadius = 148;
  const innerRadius = 64 + (variant * 8);

  const stride = 1 + width * 3;
  const raw = Buffer.alloc(stride * height);

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * stride;
    raw[rowOffset] = 0;
    const ny = y / height;

    for (let x = 0; x < width; x += 1) {
      const nx = x / width;
      const gradT = Math.min(1, Math.max(0, nx * 0.65 + ny * 0.35));
      let pixel = mixColor(baseDark, accent, gradT * 0.65);

      // Soft geometric card frame
      const inCard = x > 56 && x < width - 56 && y > 44 && y < height - 44;
      if (inCard) {
        pixel = mixColor(pixel, { r: 255, g: 255, b: 255 }, 0.08);
      }

      // Main silhouette circle/ring
      const dx = x - centerX;
      const dy = y - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < outerRadius) {
        const ringT = Math.max(0, Math.min(1, 1 - dist / outerRadius));
        pixel = mixColor(accent, highlight, ringT * 0.85);
        if (dist < innerRadius) {
          pixel = mixColor(baseDark, highlight, 0.28 + ringT * 0.25);
        }
      }

      // Accent diagonal bar
      const diag = Math.abs((x - width * 0.5) * 0.6 + (y - height * 0.5));
      if (diag < 18 && x > 140 && x < width - 140) {
        pixel = mixColor(pixel, highlight, 0.45);
      }

      const pxOffset = rowOffset + 1 + x * 3;
      raw[pxOffset] = pixel.r;
      raw[pxOffset + 1] = pixel.g;
      raw[pxOffset + 2] = pixel.b;
    }
  }

  const png = encodeRgbPng(width, height, raw);
  imageCache.set(cacheKey, png);
  return png;
};

export const generateHeroBannerPng = (): Buffer => {
  const cacheKey = 'hero-banner';
  const cached = imageCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const width = 1280;
  const height = 520;
  const c1 = hexToRgb('#090d16');
  const c2 = hexToRgb('#1d4ed8');
  const c3 = hexToRgb('#38bdf8');
  const stride = 1 + width * 3;
  const raw = Buffer.alloc(stride * height);

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * stride;
    raw[rowOffset] = 0;
    const ny = y / height;

    for (let x = 0; x < width; x += 1) {
      const nx = x / width;
      let pixel = mixColor(c1, c2, nx * 0.75 + ny * 0.25);

      const dx1 = x - width * 0.74;
      const dy1 = y - height * 0.46;
      const d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
      if (d1 < 220) {
        const t = 1 - d1 / 220;
        pixel = mixColor(pixel, c3, t * 0.65);
      }

      const dx2 = x - width * 0.84;
      const dy2 = y - height * 0.62;
      const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
      if (d2 < 120 && d2 > 92) {
        pixel = mixColor(pixel, { r: 255, g: 255, b: 255 }, 0.42);
      }

      const pxOffset = rowOffset + 1 + x * 3;
      raw[pxOffset] = pixel.r;
      raw[pxOffset + 1] = pixel.g;
      raw[pxOffset + 2] = pixel.b;
    }
  }

  const png = encodeRgbPng(width, height, raw);
  imageCache.set(cacheKey, png);
  return png;
};
