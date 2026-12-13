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

const tablist = document.querySelector('.command-list');
const layout = matchMedia('(min-width: 1024px)');
function alignTabs() {
  tablist.setAttribute('aria-orientation', layout.matches ? 'vertical' : 'horizontal');
}
layout.addEventListener('change', alignTabs);
alignTabs();

// Highlight the section occupying most of the viewport, including after hash navigation.
const navLinks = [...document.querySelectorAll('.nav__links a[href^="#"]')];
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const link = navLinks.find(item => item.hash === '#' + entry.target.id);
    if (entry.intersectionRatio >= 0.5) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}, { threshold: 0.5 });
for (const link of navLinks) observer.observe(document.querySelector(link.hash));
