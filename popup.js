function setStatus(text, isError = false) {
  const el = document.getElementById('status');
  if (!el) return;
  el.textContent = text;
  el.style.color = isError ? '#b00020' : '#333';
}

function getActiveTabId(cb) {
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => cb(tabs[0]?.id));
}

document.getElementById('highlight').addEventListener('click', () => {
  const selector = document.getElementById('selector').value.trim();
  const color = document.getElementById('color').value;
  const intensity = Number(document.getElementById('intensity').value);

  if (!selector) {
    setStatus('Please enter a selector.', true);
    return;
  }

  getActiveTabId(tabId => {
    if (!tabId) {
      setStatus('No active tab detected.', true);
      return;
    }

    chrome.tabs.sendMessage(tabId, {
      type: 'HIGHLIGHT_SELECTOR',
      selector,
      color,
      intensity
    }, (res) => {
      if (!res) {
        setStatus('Unable to reach content script. Try reloading the tab.', true);
        return;
      }
      if (res.ok) {
        const count = res.count ?? 0;
        if (count === 0) setStatus('No matches found.');
        else setStatus(`Highlighted ${count} element${count > 1 ? 's' : ''}.`);
      } else {
        setStatus(res.error || 'Failed to highlight.', true);
      }
    });
  });
});

document.getElementById('clear').addEventListener('click', () => {
  getActiveTabId(tabId => {
    if (!tabId) {
      setStatus('No active tab detected.', true);
      return;
    }
    chrome.tabs.sendMessage(tabId, { type: 'CLEAR_HIGHLIGHTS' }, (res) => {
      if (res?.ok) setStatus('Cleared highlights.');
      else setStatus('Failed to clear.', true);
    });
  });
});

document.getElementById('selector').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    document.getElementById('highlight').click();
  }
});
