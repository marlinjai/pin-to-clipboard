import { Message, Response, ErrorCode } from "../shared/types";
import { resolveBestUrl } from "./resolver";
import { fetchBytes } from "./fetcher";
import { bytesToBase64 } from "../shared/base64";
import { downloadImage } from './download';

function fail(code: ErrorCode, message: string, fallbackUrl?: string): Response {
  return { ok: false, code, message, fallbackUrl };
}

chrome.runtime.onMessage.addListener((msg: Message, _sender, sendResponse) => {
  (async (): Promise<Response> => {
    try {
      if (msg.type !== "VIDEO_ACTION") {
        if (new URL(msg.candidateUrl).origin !== 'https://i.pinimg.com') return fail('FETCH_FAILED', 'Unsupported image');
        const resolved = await resolveBestUrl(msg.pinId, msg.candidateUrl, msg.quality);
        if (msg.type === 'DOWNLOAD_IMAGE') {
          const complete = await downloadImage(resolved.url, msg.alt, msg.pinId);
          return { ok: true, type: 'DOWNLOAD', complete };
        }
        if (msg.type === 'COPY_IMAGE' && resolved.backoff && resolved.url === msg.candidateUrl) {
          return fail("CDN_BLOCKED", "CDN throttled, using displayed size", resolved.url);
        }
        try {
          const { bytes, mimeType } = await fetchBytes(resolved.url);
          if (msg.type === 'COPY_IMAGE' && (mimeType === "image/gif" || mimeType === "image/apng")) {
            return fail("ANIMATED_UNCOPYABLE", "Animated image, copy URL instead", resolved.url);
          }
          return {
            ok: true,
            type: "IMAGE",
            base64: bytesToBase64(bytes),
            mimeType,
            resolvedUrl: resolved.url,
          };
        } catch (e) {
          return fail("FETCH_FAILED", String((e as Error).message), resolved.url);
        }
      }
      if (msg.type === "VIDEO_ACTION") {
        const { mp4Url, hlsUrl } = msg.sources;
        const settings = (await chrome.storage.sync.get("settings")).settings ?? {};
        const action = settings.videoAction ?? "copy-url";
        const url = mp4Url ?? hlsUrl;
        if (!url) return fail("NO_VIDEO_SOURCE", "No video source on page");
        let downloaded = false;
        if ((action === "download" || action === "both") && mp4Url) {
          await chrome.downloads.download({ url: mp4Url });
          downloaded = true;
        }
        return { ok: true, type: "VIDEO_DONE", copiedUrl: url, downloaded };
      }
      return fail("FETCH_FAILED", "Unknown message");
    } catch (e) {
      return fail("FETCH_FAILED", String((e as Error).message));
    }
  })().then(sendResponse);
  return true; // keep channel open for async sendResponse
});

chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});
