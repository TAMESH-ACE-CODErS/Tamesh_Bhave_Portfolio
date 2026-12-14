import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

// Silver-onyx diamond favicon generator.
// 5.5mm-proportioned square rotated 45°: silver hairline border, onyx core.
// Pure Node (zlib only) so no image toolchain is required.

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuffer, data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePng(width, height, pixelAt) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = pixelAt(x, y);
      const offset = y * (stride + 1) + 1 + x * 4;
      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
      raw[offset + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const lerp = (a, b, t) => a + (b - a) * t;
const hex = (value) => [
  Number.parseInt(value.slice(1, 3), 16),
  Number.parseInt(value.slice(3, 5), 16),
  Number.parseInt(value.slice(5, 7), 16),
];

const ONYX_DARK = hex('#08080d');
const ONYX_LIGHT = hex('#1a1a24');
const SILVER_BRIGHT = hex('#f4f2ec');
const SILVER_DIM = hex('#8f8c84');

function makePixel({ radius = 0.92, border = 0.15, opaque = false } = {}) {
  return (px, py, size) => {
    const samples = 4;
    let r = 0;
    let g = 0;
    let b = 0;
    let alpha = 0;

    for (let sy = 0; sy < samples; sy += 1) {
      for (let sx = 0; sx < samples; sx += 1) {
        const x = ((px + (sx + 0.5) / samples) / size) * 2 - 1;
        const y = ((py + (sy + 0.5) / samples) / size) * 2 - 1;
        const d = Math.abs(x) + Math.abs(y);

        if (d <= radius) {
          alpha += 1;
          if (d >= radius - border) {
            const t = Math.min(1, Math.max(0, (x + y + 2) / 4));
            r += lerp(SILVER_BRIGHT[0], SILVER_DIM[0], t);
            g += lerp(SILVER_BRIGHT[1], SILVER_DIM[1], t);
            b += lerp(SILVER_BRIGHT[2], SILVER_DIM[2], t);
          } else {
            const t = Math.min(1, Math.max(0, (y + 1) / 2));
            let sr = lerp(ONYX_LIGHT[0], ONYX_DARK[0], t);
            let sg = lerp(ONYX_LIGHT[1], ONYX_DARK[1], t);
            let sb = lerp(ONYX_LIGHT[2], ONYX_DARK[2], t);
            if (Math.abs(d - radius * 0.56) < 0.012) {
              sr = sr * 0.6 + 201 * 0.4;
              sg = sg * 0.6 + 198 * 0.4;
              sb = sb * 0.6 + 189 * 0.4;
            }
            r += sr;
            g += sg;
            b += sb;
          }
        } else if (opaque) {
          alpha += 1;
          r += 5;
          g += 5;
          b += 7;
        }
      }
    }

    const total = samples * samples;
    const coverage = alpha / total;
    if (coverage === 0) return [0, 0, 0, 0];
    return [
      Math.round(r / alpha),
      Math.round(g / alpha),
      Math.round(b / alpha),
      Math.round(255 * coverage),
    ];
  };
}

function writeIcon(path, size, options) {
  const pixel = makePixel(options);
  const png = encodePng(size, size, (x, y) => pixel(x, y, size));
  writeFileSync(path, png);
  console.log(`wrote ${path} (${size}x${size})`);
}

writeIcon('public/favicon-32.png', 32);
writeIcon('public/favicon-180.png', 180);
writeIcon('public/favicon-512.png', 512);
writeIcon('public/apple-touch-icon.png', 180, { opaque: true, radius: 0.84 });
