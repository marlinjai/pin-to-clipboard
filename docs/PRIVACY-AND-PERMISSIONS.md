# Privacy and permissions

## Data
Pin to Clipboard collects nothing. No analytics, no telemetry, no remote code. Color sampling runs locally. Closing the panel discards the palette. The only stored state is two user preferences in `chrome.storage.sync`.

## Permission justifications (copy verbatim into the Web Store form)

- **storage**: "Stores only the user's two extension settings (image quality, video action). No browsing data, no media, no identifiers."
- **downloads**: "Saves images and video posters on request, and videos when the selected video action includes download."
- **host *://*.pinterest.com/***: "The extension only operates on Pinterest pages, where it adds media controls."
- **host *://i.pinimg.com/*** and **v.pinimg.com**: "Fetches the specific media the user selected. No background traffic, no other requests."

## Single purpose
Reuse selected Pinterest media in your work by copying the image, its colors or a video link, or saving the media locally.
