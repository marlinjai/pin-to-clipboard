import { dominant, preview, sample } from './palette';
import { state } from './hover-button';

const css = `
  :host{all:initial;position:fixed;z-index:2147483646;width:min(360px,100vw - 16px);color:#191919;font:14px/1.4 system-ui,sans-serif;color-scheme:light}
  section{padding:14px;background:white;border-radius:18px;box-shadow:0 8px 32px #0003,0 0 0 1px #0002;max-height:calc(100dvh - 16px);overflow:auto;box-sizing:border-box}
  header{display:flex;align-items:center;justify-content:space-between;font-size:17px;font-weight:650}
  button{color:inherit;background:#eee;border:none;font:inherit;cursor:pointer;border-radius:12px;padding:0}
  button:hover{filter:brightness(.91)}button:focus-visible{outline:3px solid #1462ce;outline-offset:2px;z-index:3}
  header button{width:32px;height:32px;font-size:22px;border-radius:50%}
  figure{margin:16px auto;position:relative;width:fit-content;max-width:100%}
  canvas{display:block;width:auto;height:auto;max-width:100%;max-height:40dvh;border-radius:8px}
  figure button{position:absolute;transform:translate(-50%,-50%);border-radius:50%;border:2px solid white;box-shadow:0 0 0 1px #111,0 2px 5px #0005;width:26px;height:26px;touch-action:none;cursor:crosshair;font-weight:700}
  figure button:focus{z-index:2}
  nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(55px,1fr));gap:6px}
  nav button{font:12px/26px monospace;background:white}i{display:block;height:38px;border-radius:7px;box-shadow:inset 0 0 0 1px #0002}
  footer button{background:#cf0020;color:white;font-weight:650;width:100%;padding:10px;border-radius:24px}
  output{display:block;color:#474747;margin-top:8px;font-size:13px}
`;

function editor(root: ShadowRoot, {canvas, pixels}: Awaited<ReturnType<typeof preview>>) {
  const figure = root.querySelector('figure')!;
  const status = root.querySelector('output')!;
  const colors = dominant(pixels);
  const hint = 'Drag a marker or use arrow keys. Select a swatch to copy.';
  status.textContent = hint;
  canvas.setAttribute('aria-label', 'Still image preview');
  figure.append(canvas);
  let revision = 0;
  async function copy(text: string) {
    const request = ++revision;
    try {
      await navigator.clipboard.writeText(text);
      if (request === revision) status.textContent = text.includes(',') ? 'Palette copied' : `${text} copied`;
    } catch {
      if (request === revision) status.textContent = `Clipboard blocked. Copy manually: ${text}`;
    }
  }
  colors.forEach((point, index) => {
    const marker = document.createElement('button');
    marker.textContent = String(index + 1);
    const swatch = document.createElement('button');
    const chip = document.createElement('i');
    const label = document.createTextNode('');
    swatch.append(chip, label);
    swatch.onclick = () => void copy(point.hex);
    function move(x: number, y: number) {
      revision++;
      status.textContent = hint;
      Object.assign(point, sample(pixels, x, y));
      marker.style.left = `${100 * (point.x + .5) / pixels.width}%`;
      marker.style.top = `${100 * (point.y + .5) / pixels.height}%`;
      marker.style.background = chip.style.background = label.data = point.hex;
      const i = (point.y * pixels.width + point.x) * 4;
      const d = pixels.data;
      const luminance = [0.2126,0.7152,0.0722].reduce((sum,w,k) => {
        const v = d[i+k]! / 255;
        return sum + w * (v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
      }, 0);
      marker.style.color = luminance > .179 ? 'black' : 'white';
      marker.setAttribute('aria-label', `Sample ${index+1}: ${point.hex}. Move with arrow keys`);
      swatch.setAttribute('aria-label', `Copy ${point.hex}, sample ${index+1}`);
    }
    move(point.x, point.y);
    marker.onpointerdown = e => {
      marker.focus({preventScroll:true});
      marker.setPointerCapture(e.pointerId);
    };
    marker.onpointermove = e => {
      if (!marker.hasPointerCapture(e.pointerId)) return;
      const r = canvas.getBoundingClientRect();
      move((e.clientX-r.left)*pixels.width/r.width, (e.clientY-r.top)*pixels.height/r.height);
    };
    marker.onkeydown = e => {
      const step = e.shiftKey ? 10 : 1;
      const dx = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0;
      const dy = e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0;
      if (dx || dy) {
        e.preventDefault();
        move(point.x + dx, point.y + dy);
      }
    };
    figure.append(marker);
    root.querySelector('nav')!.append(swatch);
  });
  const all = document.createElement('button');
  all.textContent = 'Copy palette';
  all.onclick = () => void copy(colors.map(c => c.hex).join(', '));
  root.querySelector('footer')!.append(all);
}

let dismiss: (() => void) | undefined;
export async function openPalette(trigger: HTMLButtonElement, poster: boolean,
  valid: () => boolean, load: () => Promise<Blob>) {
  const toggle = trigger.getAttribute('aria-expanded') === 'true';
  dismiss?.();
  if (toggle) return;
  const host = document.createElement('div');
  host.dataset.ptcPanel = '';
  const root = host.attachShadow({mode:'open'});
  const title = poster ? 'Video poster colors' : 'Image colors';
  root.innerHTML = `<style>${css}</style><section role="dialog" aria-label="${title}">
    <header>${title}<button aria-label="Close palette">×</button></header>
    <figure></figure><nav aria-label="Swatches"></nav><footer></footer>
    <output role="status">Extracting colors...</output></section>`;
  const controller = new AbortController();
  const {signal} = controller;
  function close(restore = false) {
    if (signal.aborted) return;
    controller.abort();
    dismiss = undefined;
    host.remove();
    state(trigger, 'idle');
    trigger.setAttribute('aria-expanded','false');
    if (restore) trigger.focus({preventScroll:true});
  }
  dismiss = close;
  const current = () => !signal.aborted && host.isConnected && trigger.isConnected && valid();
  function position() {
    if (!current()) return close();
    const r = trigger.getBoundingClientRect();
    const {width,height} = host.getBoundingClientRect();
    const card = trigger.closest('[data-ptc-host]')?.getBoundingClientRect() ?? r;
    const left = card.right + width + 24 <= innerWidth ? card.right + 16 :
      card.left >= width + 24 ? card.left - width - 16 : r.right + 52;
    const x = Math.max(8, Math.min(innerWidth-width-8, left));
    const y = Math.max(8, Math.min(innerHeight-height-8, r.bottom-height));
    if (host.style.left !== `${x}px`) host.style.left = `${x}px`;
    if (host.style.top !== `${y}px`) host.style.top = `${y}px`;
    requestAnimationFrame(position);
  }
  document.addEventListener('pointerdown', e => {
    const path = e.composedPath();
    if (!path.includes(host) && !path.includes(trigger)) close();
  }, {capture:true, signal});
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    }
  }, {capture:true, signal});
  window.addEventListener('pagehide', () => close(), {signal});
  for (const name of ['click','pointerdown','keydown','keyup']) host.addEventListener(name, e => e.stopPropagation());
  const exit = root.querySelector('button')!;
  exit.onclick = () => close(true);
  trigger.setAttribute('aria-expanded','true');
  state(trigger, 'loading');
  document.body.append(host);
  position();
  exit.focus({preventScroll:true});
  try {
    const source = await load();
    if (!current()) return close();
    const image = await preview(source);
    if (!current()) return close();
    editor(root, image);
    state(trigger,'idle');
  } catch (e) {
    if (!current()) return close();
    state(trigger,'error');
    root.querySelector('output')!.textContent = /context invalidated/i.test(String(e))
      ? 'Extension updated. Reload Pinterest.' : 'Cannot read this image. Close and retry after it loads.';
  }
}
