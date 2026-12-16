export async function fetchBytes(url: string): Promise<{ bytes: ArrayBuffer; mimeType: string }> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`fetch ${url} -> ${res.status}`);
  const mimeType = res.headers.get("content-type")?.split(";")[0]?.trim() || "application/octet-stream";
  const limit = 24 * 1024 * 1024;
  if (!res.body || Number(res.headers.get('content-length')) > limit) throw new Error('Image unavailable or too large');
  const reader = res.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > limit) {
      await reader.cancel();
      throw new Error('Image too large');
    }
    chunks.push(value);
  }
  const bytes = await new Blob(chunks).arrayBuffer();
  return { bytes, mimeType };
}
