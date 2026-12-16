export function filename(url: string, alt: string, pin: string) {
  const slug = (s: string) => Array.from(s.normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')).slice(0, 55).join('').replace(/^-|-$/g, '');
  const name = slug(alt) || `pin-${slug(pin) || 'image'}`;
  const safe = /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(name) ? `pin-${name}` : name;
  const ext = new URL(url).pathname.match(/\.(jpe?g|webp|png|gif|avif|apng)$/i)?.[1];
  if (!ext) throw new Error('Unsupported image format');
  return `${safe}.${ext.toLowerCase()}`;
}

export async function downloadImage(url: string, alt: string, pin: string): Promise<boolean> {
  const id = await chrome.downloads.download({ url, filename: filename(url, alt, pin), saveAs: false });
  if (!Number.isInteger(id)) throw new Error('Download rejected');
  // Registration alone is not success. Check the snapshot too, in case a small
  // file finished before the listener was registered.
  return new Promise((resolve, reject) => {
    function finish(state?: string) {
      if (state === 'in_progress') return;
      clearTimeout(timer);
      chrome.downloads.onChanged.removeListener(changed);
      if (state === 'complete' || state === 'pending') resolve(state === 'complete');
      else reject(new Error('Download interrupted'));
    }
    function changed(delta: chrome.downloads.DownloadDelta) {
      if (delta.id === id && delta.state) finish(delta.state.current);
    }
    const timer = setTimeout(() => finish('pending'), 12000);
    chrome.downloads.onChanged.addListener(changed);
    chrome.downloads.search({ id }).then(items => finish(items[0]?.state), () => finish());
  });
}
