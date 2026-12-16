---
type: plan
status: completed
title: Selectable color palettes from Pinterest pins
summary: Add palette and direct-download controls beside the existing copy action. Extract colors locally, refine five samples, and copy individual colors or the full palette.
date: 2026-12-15
tags: [chrome-extension, pinterest, color]
---

# Selectable color palettes from Pinterest pins

## Goal

Add palette and download buttons beside the existing image-copy button on Pinterest pins. A click opens a small panel with the pin image, five automatically chosen colors, and five sample markers. The user can move a marker to choose another color from the image. Each color is shown as a swatch and a hexadecimal value. Clicking a swatch copies its value. A separate action copies all five values in order.

This is similar to Adobe Color's image extraction interaction. It does not require an Adobe service or account.

## Scope

- Works on image pins in boards, home, search, and the detail view. On a video pin, the palette and image download use the poster image and label it as such.
- Use the existing image URL resolver and extension-side fetch. The Pinterest page's image cannot be read directly from a canvas because of cross-origin restrictions. Decode a copy of the fetched bytes locally and sample a bounded, downscaled image.
- Start with five distinct dominant colors. Moving a marker replaces only its own swatch. Reopening the panel resets to the current pin image's automatic palette. No cross-pin state is persisted.
- Copy one hexadecimal color or a comma-separated palette to the clipboard. Show success and failure in the panel.
- Download the resolved image in one click through the existing Chrome downloads permission. Use the pin alt text as a safe filename when available, otherwise a pin identifier. Surface a failed download instead of implying success.
- Keep the existing copy button's one-click behavior. The palette button must have its own accessible name, keyboard focus, and loading state.
- Handle missing images, animated media, expired extension contexts, blocked fetches, clipboard denial, and a pin being removed while the panel is open. Never show a palette derived from a different pin after navigation.
- Reuse current host permissions. No remote color service, account, analytics, or new data collection.

## Interaction

1. Hover or focus a pin to reveal three compact controls: Copy image, Extract colors, and Download image. Keep them usable on narrow pins.
2. Extract colors opens one panel anchored to the pin. It shows a preview, five sample markers, five swatches, and Copy palette.
3. Drag or use arrow keys on a marker to refine its color. Clicking a swatch copies its hexadecimal value. Escape closes the panel and returns focus to the palette button.
4. Download image saves the resolved image immediately and shows success or an actionable error.
5. Only one palette panel is open at once. Clicking another pin opens that pin's palette. Closing or navigating away discards the temporary selection.

## Implementation shape

- Extend `src/content/hover-button.ts` to render the two new controls and accessible states.
- Reuse image resolution and fetching in `src/background/index.ts`. Move shared image-byte decoding into a bounded palette module in the content script, with tests for decoding, sampling, and color ordering.
- Build the panel in an isolated container so Pinterest styles and click handlers do not interfere. Keep the layout within the viewport and usable at narrow widths. Route the download action through `src/background/index.ts` and reuse its resolved image URL.
- Add browser scenarios for image and video poster pins, navigation, unavailable media, a failed download, clipboard denial, and keyboard use. Focused local checks before push: typecheck, affected unit tests, and relevant browser scenario. Full suite in continuous integration.
- Update the Chrome Web Store listing, screenshots, and single-purpose explanation to cover copying and sampling pin image colors. Publish the update only after reviewing the store-facing text.

## Decisions approved

- Three controls per pin: copy, palette, and download. The download uses the current image-quality setting and a simple safe filename. The more elaborate artificial-intelligence filename fallback and multi-pin ZIP remain in the existing roadmap item.
- Five colors by default, with individual sample markers that can be moved. This offers immediate results and precise adjustment without a separate editor page. The tradeoff is a somewhat larger panel than a simple swatch list.
- Hexadecimal values are the initial output. This keeps copy behavior unambiguous. Other color formats can be added only if actual use calls for them.
- Color extraction stays fully local in the browser. This avoids a service dependency and keeps the existing privacy posture.

## Decision record

Marlin approved the three-control plan on 2026-12-15 and requested implementation in a fresh Herdr space using Astra 6.3. The separate smart-filename and multi-pin-download item remains outside this branch.

## Build boundary

Implement this as one focused feature branch after this plan is decided. The separate artificial-intelligence filename fallback and multi-pin ZIP work stays outside this branch.
