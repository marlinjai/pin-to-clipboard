import { classifyCard } from './pin-detection';

export type ButtonState = 'idle' | 'loading' | 'ok' | 'error';
type Action = 'copy' | 'palette' | 'download';
const paths = {
  copy: 'M9 9h12v12H9z M5 15H3V3h12v2',
  palette: 'M12 3a9 9 0 1 0 0 18c4 0-2-6 4-6h2c5 0 4-12-6-12Z M7 11h1 M10 7h1 M15 8h1 M17 11h1',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  loading: 'M4 12h1m6 0h1m6 0h1',
  ok: 'M4 12l5 5L20 6',
  error: 'M12 4v10m0 5v1',
};

export function state(button: HTMLButtonElement, value: ButtonState) {
  button.dataset.state = value;
  button.setAttribute('aria-busy', String(value === 'loading'));
  button.querySelector('path')!.setAttribute('d', paths[value === 'idle' ? button.dataset.ptc as Action : value]);
}

function ensureStyle() {
  if (document.getElementById('ptc-style')) return;
  const style = document.createElement('style');
  style.id = 'ptc-style';
  style.textContent = `
    [data-ptc-host]{position:relative}
    [data-ptc-tools]{position:absolute;left:6px;bottom:6px;max-width:calc(100% - 12px);display:flex;flex-wrap:wrap;gap:4px;opacity:0;pointer-events:none;z-index:2147483600}
    [data-ptc-host]:is(:hover,:focus-within)>[data-ptc-tools],
    [data-ptc-tools]:has([data-state]:not([data-state=idle]),[aria-expanded=true]){opacity:1;pointer-events:auto}
    @media(hover:none){[data-ptc-tools]{opacity:1;pointer-events:auto}}
    [data-ptc-tools]>button[data-ptc]{all:unset;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:white;color:#191919;cursor:pointer;box-shadow:0 2px 8px #0003}
    [data-ptc-tools]>button[data-ptc=copy]{background:#cf0020;color:white}
    [data-ptc-tools]>button[data-ptc]:hover{filter:brightness(.88)}
    [data-ptc-tools]>button[data-ptc]:focus-visible{outline:2px solid black;box-shadow:0 0 0 4px white}
  `;
  document.head.append(style);
}

const bound = new WeakMap<HTMLElement, HTMLElement>();
export function attachHoverButton(card: HTMLElement, copy: (c: HTMLElement) => void,
  action?: (card: HTMLElement, button: HTMLButtonElement) => void) {
  ensureStyle();
  let tools = bound.get(card);
  if (!tools || tools.parentNode !== card) {
    card.querySelector(':scope > [data-ptc-tools]')?.remove();
    tools = document.createElement('div');
    tools.dataset.ptcTools = '';
    card.dataset.ptcHost = '';
    for (const name of ['copy','palette','download'] as const) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.ptc = name;
      button.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path/></svg>`;
      state(button, 'idle');
      button.onclick = e => {
        e.preventDefault();
        e.stopPropagation();
        if (button.dataset.state === 'loading') return;
        if (name === 'copy') copy(card);
        else action?.(card, button);
      };
      tools.append(button);
    }
    card.append(tools);
    bound.set(card, tools);
  }
  const video = classifyCard(card) === 'video';
  const media = video ? 'video poster' : 'image';
  const labels = [video && card.dataset.testId === 'pin-closeup' ? 'Video action' : `Copy ${media}`,
    video ? 'Extract colors from video poster' : 'Extract colors', `Download ${media}`];
  const buttons = tools.querySelectorAll('button');
  buttons.forEach((button, i) => {
    if (button.title !== labels[i]) button.setAttribute('aria-label', button.title = labels[i]!);
  });
  return {setState: (value: ButtonState) => state(buttons[0]!, value)};
}
