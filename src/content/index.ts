import { findPinCards, classifyCard, extractCandidateImageUrl, extractVideoSources } from "./pin-detection";
import { attachHoverButton, state } from "./hover-button";
import { copyImage, send } from "./clipboard";
import { imageBlob } from './palette';
import { openPalette } from './panel';
import { showToast } from "./toast";
import { getSettings } from "../options/storage";

let scheduled = false;
function scheduleScan(root: ParentNode = document) {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    scan(root);
  }, 150);
}

function pinIdFromCard(card: HTMLElement): string {
  return (
    card.dataset.pinId ??
    card.querySelector<HTMLAnchorElement>("a[href*='/pin/']")?.href.match(/\/pin\/(\d+)/)?.[1] ??
    location.pathname.match(/\/pin\/(\d+)/)?.[1] ?? 'image'
  );
}

// chrome.* calls on a content script whose extension was reloaded throw
// "Extension context invalidated." The tab still has the orphaned content
// script until the page is reloaded. Detect and tell the user once.
function isContextInvalidated(e: unknown): boolean {
  return /Extension context invalidated/i.test(String((e as Error)?.message ?? ""));
}

async function handleClick(
  card: HTMLElement,
  setState: (s: "loading" | "ok" | "error") => void
) {
  try {
    const settings = await getSettings();
    const kind = classifyCard(card);
    const pinId = pinIdFromCard(card);
    setState("loading");

    if (kind === "video" && document.querySelector("[data-test-id=pin-closeup]") === card) {
      const sources = extractVideoSources(card);
      const r = (await chrome.runtime.sendMessage({ type: "VIDEO_ACTION", pinId, sources })) as {
        ok: boolean;
        type?: string;
        copiedUrl?: string;
        downloaded?: boolean;
      };
      if (r?.ok && r.type === "VIDEO_DONE") {
        if (r.copiedUrl) await navigator.clipboard.writeText(r.copiedUrl);
        setState("ok");
        showToast(r.downloaded ? "Video downloaded, URL copied" : "Video URL copied", "ok");
        return;
      }
      setState("error");
      showToast("No video source found", "error");
      return;
    }

    const candidate =
      kind === "video"
        ? extractVideoSources(card).posterUrl ?? null
        : extractCandidateImageUrl(card);
    if (!candidate) {
      setState("error");
      showToast("Image not ready yet, try again", "error");
      return;
    }
    const r = await copyImage({ pinId, candidateUrl: candidate, quality: settings.imageQuality });
    if (r.ok) {
      setState("ok");
      showToast(
        r.fellBackToUrl ? "Couldn't copy image, copied URL instead" : "Image copied",
        r.fellBackToUrl ? "info" : "ok"
      );
    } else {
      setState("error");
      showToast(r.errorMessage ?? "Copy failed", "error");
    }
  } catch (e) {
    setState("error");
    if (isContextInvalidated(e)) {
      showToast("Please reload this page (extension was updated)", "error");
    } else {
      showToast("Copy failed", "error");
    }
  }
}

async function imageAction(card: HTMLElement, button: HTMLButtonElement) {
  const poster = classifyCard(card) === 'video';
  const candidate = () => poster ? extractVideoSources(card).posterUrl : extractCandidateImageUrl(card);
  const candidateUrl = candidate();
  const pinId = pinIdFromCard(card);
  const route = location.href;
  const valid = () => route === location.href && pinId === pinIdFromCard(card) &&
    poster === (classifyCard(card) === 'video') && candidateUrl === candidate();
  const args = async () => {
    if (!candidateUrl) throw new Error('Missing image');
    const {imageQuality: quality} = await getSettings();
    if (!button.isConnected || !valid()) throw new Error('Pin changed');
    return {pinId, candidateUrl, quality};
  };
  if (button.dataset.ptc === 'palette') {
    return openPalette(button, poster, valid, async () => {
      const result = await send({type:'PALETTE_IMAGE', ...await args()});
      if (!result.ok || result.type !== 'IMAGE') throw new Error('Unavailable');
      return imageBlob(result);
    });
  }
  state(button, 'loading');
  try {
    const alt = card.querySelector('img')?.alt ?? '';
    const result = await send({type:'DOWNLOAD_IMAGE', ...await args(), alt});
    if (!result.ok || result.type !== 'DOWNLOAD') throw new Error('Failed');
    state(button, result.complete ? 'ok' : 'idle');
    showToast(result.complete ? (poster ? 'Video poster downloaded' : 'Image downloaded') :
      'Check Chrome Downloads for progress', result.complete ? 'ok' : 'info');
  } catch (error) {
    state(button, 'error');
    showToast(isContextInvalidated(error) ? 'Extension updated. Reload Pinterest.' :
      'Download failed. Reload the pin and retry.', 'error', 4000);
  } finally {
    setTimeout(() => { if (button.dataset.state !== 'loading') state(button,'idle'); }, 1800);
  }
}

function scan(root: ParentNode) {
  for (const card of findPinCards(root as Document | HTMLElement)) {
    const api = attachHoverButton(card, async c => {
      api.setState('loading');
      await handleClick(c, api.setState);
      setTimeout(() => {
        if (c.querySelector('[data-ptc=copy]')?.getAttribute('data-state') !== 'loading') api.setState('idle');
      }, 1800);
    }, imageAction);
  }
}

function hookRouteChanges() {
  const fire = () => scheduleScan(document);
  for (const m of ["pushState", "replaceState"] as const) {
    const orig = history[m];
    history[m] = function (this: History, ...args: Parameters<History[typeof m]>) {
      const r = orig.apply(this, args as never);
      fire();
      return r;
    } as History[typeof m];
  }
  window.addEventListener("popstate", fire);
}

function start() {
  scan(document);
  new MutationObserver(() => scheduleScan(document)).observe(document.body, {
    childList: true,
    subtree: true,
  });
  hookRouteChanges();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
