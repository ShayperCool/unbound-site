const scene = document.querySelector('.scene');
if (scene) {
  const slider = scene.querySelector('input');
  function updateView() {
    scene.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% wireframe, ' + (100 - slider.value) + '% shaded');
  }
  slider.addEventListener('input', updateView);
  updateView();
}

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
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    viewport.scrollTop = 0;
  });
}
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
