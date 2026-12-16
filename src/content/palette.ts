import { base64ToBytes } from '../shared/base64';

export function imageBlob(image: { base64: string; mimeType: string }) {
  return new Blob([base64ToBytes(image.base64) as BlobPart], { type: image.mimeType });
}

export async function preview(blob: Blob) {
  // A bitmap freezes animated images on their first frame. Composite alpha
  // against the same white that is visible behind the preview.
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 384 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return { canvas, pixels: ctx.getImageData(0, 0, canvas.width, canvas.height) };
  } finally {
    bitmap.close();
  }
}

type Pixels = Pick<ImageData, 'width' | 'height' | 'data'>;
export function sample({width, height, data}: Pixels, x: number, y: number) {
  x = Math.max(0, Math.min(width - 1, Math.floor(x)));
  y = Math.max(0, Math.min(height - 1, Math.floor(y)));
  const i = (y * width + x) * 4;
  const color = (data[i]! << 16) | (data[i+1]! << 8) | data[i+2]!;
  return { x, y, hex: '#' + color.toString(16).padStart(6, '0').toUpperCase() };
}

// Count 4-bit channel bins, but always return real pixels. Favor populous
// bins separated in color space, then order the winners by population.
export function dominant(pixels: Pixels) {
  const { data, width, height } = pixels;
  const bins = new Map<number, { count: number; index: number; distance: number }>();
  for (let i = 0; i < data.length; i += 4) {
    const key = (data[i]! >> 4) * 256 + (data[i+1]! >> 4) * 16 + (data[i+2]! >> 4);
    const bin = bins.get(key);
    if (!bin) bins.set(key, {count: 1, index: i, distance: Infinity});
    // Deterministic reservoir sampling avoids clustering markers at the top edge.
    else {
      bin.count++;
      const hash = Math.imul(i ^ (i >>> 7), 2654435761) >>> 0;
      if (hash < 2 ** 32 / bin.count) bin.index = i;
    }
  }
  const pool = [...bins.values()];
  const chosen: typeof pool = [];
  while (chosen.length < 5 && pool.length) {
    const score = (b: typeof pool[number]) => b.count * Math.min(10000, b.distance);
    const best = pool.reduce((a,b) => score(b) > score(a) ? b : a);
    chosen.push(best);
    pool.splice(pool.indexOf(best), 1);
    for (const b of pool) {
      let d = 0;
      for (let c = 0; c < 3; c++) d += (data[b.index+c]! - data[best.index+c]!) ** 2;
      b.distance = Math.min(b.distance, d);
    }
  }
  const at = (i: number) => sample(pixels, i % width, Math.floor(i / width));
  const result = chosen.sort((a,b) => b.count - a.count).map(b => at(b.index / 4));
  // Low-contrast art may contain several distinct colors in the same bin.
  for (let i = 0; result.length < 5 && i < width * height; i++) {
    const p = at(i);
    if (!result.some(s => s.hex === p.hex)) result.push(p);
  }
  // Solid images still get five editable handles, never invented colors.
  while (result.length < 5) result.push(sample(pixels, width * (result.length + .5) / 5, height / 2));
  return result;
}
