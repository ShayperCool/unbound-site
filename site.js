// Defer the entire recording until the visitor asks to play it.
const showcase = document.querySelector('.showcase');
const film = document.getElementById('film');
const video = film.querySelector('video');
const playbackError = film.querySelector('p');

function showDownload() {
  video.hidden = true;
  playbackError.hidden = false;
  playbackError.querySelector('a').focus();
}

showcase.addEventListener('click', event => {
  if (!film.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  video.hidden = false;
  playbackError.hidden = true;
  film.showModal();
  if (!video.src || video.error) video.src = showcase.href;
  video.play().catch(error => {
    // With autoplay restricted, keep native controls available for a second tap.
    if (film.open && error.name !== 'NotAllowedError' && error.name !== 'AbortError') showDownload();
  });
});
video.addEventListener('error', () => { if (film.open) showDownload(); });
film.addEventListener('close', () => video.pause());
film.addEventListener('click', event => { if (event.target === film) film.close(); });

async function copyCommand(code) {
  try {
    await navigator.clipboard.writeText(code.textContent);
    return 'Copied';
  } catch {
    // In an insecure context or after a permission denial, leave the command selected for manual copy.
    const selection = window.getSelection();
    selection.selectAllChildren(code);
    try {
      if (document.execCommand('copy')) {
        selection.removeAllRanges();
        return 'Copied';
      }
    } catch { /* Manual copy is still available. */ }
    return 'Select Copy from the menu';
  }
}

for (const snippet of document.querySelectorAll('.snippet')) {
  const code = snippet.querySelector('code');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy';
  button.title = 'Copy command';
  button.setAttribute('aria-label', 'Copy command');
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/></svg><span role="status"></span>';
  const feedback = button.querySelector('[role="status"]');
  let timer;
  button.addEventListener('click', async () => {
    const result = await copyCommand(code);
    clearTimeout(timer);
    feedback.textContent = result;
    timer = setTimeout(() => { feedback.textContent = ''; }, 2500);
  });
  snippet.append(button);
}

const tablists = document.querySelectorAll('.command-list');
const layout = matchMedia('(min-width: 1024px)');
function alignTabs() {
  for (const list of tablists) list.setAttribute('aria-orientation', layout.matches ? 'vertical' : 'horizontal');
}
layout.addEventListener('change', alignTabs);
alignTabs();

// The viewport scrolls at the original resolution on small screens.
const viewer = document.getElementById('viewer');
const viewport = viewer.querySelector('.viewport');
const expanded = viewer.querySelector('img');
for (const button of document.querySelectorAll('.zoom')) {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    expanded.src = image.src;
    expanded.alt = image.alt;
    viewer.showModal();
    // Focus on the Open button at the right edge, or the centered modal and toolbar.
    const focus = button.closest('#gui-open') ? 1 : 0.5;
    function positionImage() {
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) * focus;
      viewport.scrollTop = 0;
    }
    expanded.onload = positionImage;
    if (expanded.complete) positionImage();
  });
}
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
