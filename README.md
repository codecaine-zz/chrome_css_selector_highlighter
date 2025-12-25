# CSS Selector Highlighter

A simple Chrome extension to highlight elements on the current page that match a CSS selector.

## Screenshot

![CSS Selector Highlighter in action](screenshot.png)

## Installation
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable "Developer mode" (top-right).
3. Click "Load unpacked" and select the folder containing this extension.

## Usage
- Click the extension icon to open the popup.
- Enter a CSS selector (e.g., `.my-class`, `#id`, `div > a`).
- Pick a color and adjust the intensity slider.
- Click **Highlight** to mark matching elements; the first match is centered.
- Click **Clear** to remove highlights.

## Notes
- If you see "Unable to reach content script", reload the tab and try again.
- Intensity adjusts both fill and glow to improve readability on different backgrounds.
