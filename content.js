function withAlpha(color, alpha) {
  // Convert a 6-digit hex (e.g., #RRGGBB) to rgba with the given alpha.
  if (typeof color === 'string' && color.startsWith('#') && color.length === 7) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  // Fallback: return original color if parsing fails (supports named colors)
  return color;
}

function computeAlphas(intensity = 40) {
  // intensity: 0-100
  const clamp = v => Math.max(0, Math.min(100, Number.isFinite(v) ? v : 40));
  const i = clamp(intensity) / 100; // 0..1
  // Strengthen the range to make changes more noticeable
  const fillAlpha = 0.05 + i * (0.55 - 0.05); // 0.05 .. 0.55
  const glowAlpha = 0.10 + i * (0.85 - 0.10); // 0.10 .. 0.85
  return { fillAlpha, glowAlpha };
}

function computeSizes(intensity = 40) {
  const clamp = v => Math.max(0, Math.min(100, Number.isFinite(v) ? v : 40));
  const i = clamp(intensity) / 100; // 0..1
  const outlineW = 1 + Math.round(i * 3); // 1px .. 4px
  const outlineOffset = 1 + Math.round(i * 3); // 1px .. 4px
  const glowSpread = 2 + Math.round(i * 12); // 2px .. 14px
  const radius = 3 + Math.round(i * 5); // 3px .. 8px
  return { outlineW, outlineOffset, glowSpread, radius };
}

function ensureStyleInjected() {
  if (document.getElementById('css-highlighter-style')) return;
  const style = document.createElement('style');
  style.id = 'css-highlighter-style';
  style.textContent = `
    [data-css-highlighter="true"] {
      background-color: var(--ch-fill, transparent) !important;
      outline: var(--ch-outline-w, 2px) solid var(--ch-color, #ffeb3b) !important;
      outline-offset: var(--ch-outline-offset, 2px) !important;
      box-shadow: 0 0 0 var(--ch-glow-spread, 4px) var(--ch-glow, transparent) !important;
      border-radius: var(--ch-radius, 4px) !important;
    }
  `;
  document.documentElement.appendChild(style);
}

function clearPreviousHighlights() {
  document.querySelectorAll('[data-css-highlighter="true"]').forEach(el => {
    // Clear both legacy inline styles and attribute flag
    el.style.outline = '';
    el.style.outlineOffset = '';
    el.style.backgroundColor = '';
    el.style.boxShadow = '';
    el.style.borderRadius = '';
    el.removeAttribute('data-css-highlighter');
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'HIGHLIGHT_SELECTOR') {
    const { selector, color, intensity } = msg;
    ensureStyleInjected();
    clearPreviousHighlights();

    let elements;
    try {
      elements = document.querySelectorAll(selector);
    } catch (e) {
      console.warn('Invalid selector:', selector, e);
      sendResponse && sendResponse({ ok: false, error: 'Invalid selector' });
      return;
    }

    const { fillAlpha, glowAlpha } = computeAlphas(intensity);
    const { outlineW, outlineOffset, glowSpread, radius } = computeSizes(intensity);
    const fill = withAlpha(color, fillAlpha);
    const glow = withAlpha(color, glowAlpha);

    // Set CSS variables once; elements use the attribute selector to pick styles
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--ch-color', color);
    rootStyle.setProperty('--ch-fill', fill);
    rootStyle.setProperty('--ch-glow', glow);
    rootStyle.setProperty('--ch-outline-w', `${outlineW}px`);
    rootStyle.setProperty('--ch-outline-offset', `${outlineOffset}px`);
    rootStyle.setProperty('--ch-glow-spread', `${glowSpread}px`);
    rootStyle.setProperty('--ch-radius', `${radius}px`);

    elements.forEach((el, idx) => {
      el.setAttribute('data-css-highlighter', 'true');

      // Bring the first match to the center of the viewport
      if (idx === 0) {
        try {
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        } catch (_) {}
      }
    });

    sendResponse && sendResponse({ ok: true, count: elements.length });
  } else if (msg.type === 'CLEAR_HIGHLIGHTS') {
    clearPreviousHighlights();
    sendResponse && sendResponse({ ok: true });
  }
});
