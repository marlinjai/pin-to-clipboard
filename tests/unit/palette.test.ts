import { expect, it, vi } from 'vitest';
import { dominant, imageBlob, sample, preview } from '../../src/content/palette';
import { filename, downloadImage } from '../../src/background/download';

function row(...reds: number[]) {
  return { width: reds.length, height: 1, data: new Uint8ClampedArray(reds.flatMap(r => [r,0,0,255])) };
}

it('orders bins by population, preserves coordinates and clamps dragged samples', () => {
  const pixels = row(0,64,128,192,255,255,255,255,255,192,192,192,128,128,64);
  const colors = dominant(pixels);
  expect(colors.map(c=>c.hex)).toEqual(['#FF0000','#C00000','#800000','#400000','#000000']);
  for (const p of colors) expect(sample(pixels,p.x,p.y)).toEqual(p);
  expect(sample(pixels,999,-1).hex).toBe('#400000');
});

it('retains subtle differences and never invents shades', () => {
  expect(new Set(dominant(row(1,2,3,4,5)).map(c=>c.hex)).size).toBe(5);
  expect(dominant(row(1)).map(c=>c.hex)).toEqual(Array(5).fill('#010000'));
});

it('decodes bytes, limits preview dimensions and releases the bitmap', async () => {
  const close = vi.fn();
  const blob = imageBlob({base64:'AQID',mimeType:'image/gif'});
  expect(blob.size).toBe(3);
  vi.stubGlobal('createImageBitmap', async () => ({width:4000,height:2000,close}));
  const read = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({fillRect:vi.fn(),drawImage:vi.fn(),getImageData:read} as unknown as CanvasRenderingContext2D);
  try {
    await preview(blob);
    expect(read).toHaveBeenCalledWith(0,0,384,192);
    expect(close).toHaveBeenCalledOnce();
  } finally { vi.restoreAllMocks(); vi.unstubAllGlobals(); }
});

const url = 'https://i.pinimg.com/originals/photo.webp?q=1';
it('uses a bounded portable filename and the resolved extension', () => {
  expect(filename(url,'../Grün: Sky?','12')).toBe('grün-sky.webp');
  expect(filename(url,'สีฟ้า','12')).toBe('สีฟ้า.webp');
  expect(filename(url,'CON','12')).toBe('pin-con.webp');
  expect(filename(url,'...','12')).toBe('pin-12.webp');
  expect(filename(url,'🌿'.repeat(50)+'湖'.repeat(100),'12').length).toBeLessThan(65);
});

it('reports interruption even for a download already accepted by Chrome', async () => {
  const removeListener = vi.fn();
  vi.stubGlobal('chrome',{downloads:{download:async()=>4, search:async()=>[{state:'interrupted'}],
    onChanged:{addListener:vi.fn(),removeListener}}});
  try {
    await expect(downloadImage(url,'','12')).rejects.toThrow('interrupted');
    expect(removeListener).toHaveBeenCalledOnce();
  } finally { vi.unstubAllGlobals(); }
});
