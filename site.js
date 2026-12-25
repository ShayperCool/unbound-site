import './copy.js';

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

// OS-aware Unbound Hub download links.
const PLATFORMS = {
  'macos-arm64': { label: 'macOS', iconClass: 'platform-icon--macos' },
  'windows-x86_64': { label: 'Windows', iconClass: 'platform-icon--windows' },
  'linux-x86_64': { label: 'Linux', iconClass: 'platform-icon--linux' },
};
const RELEASES_API = 'https://api.github.com/repos/ShayperCool/unbound/releases?per_page=10';
const RELEASES_FALLBACK = 'https://github.com/ShayperCool/unbound/releases/latest';
const CACHE_KEY = 'unbound:hub-downloads:v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

export function detectPlatform(nav = navigator) {
  const raw = [
    nav?.userAgentData?.platform,
    nav?.platform,
    nav?.userAgent,
  ].filter(Boolean).join(' ').toLowerCase();

  if (/(macintosh|macos|macintel|mac os x|darwin)/.test(raw) && !/(iphone|ipad|ipod)/.test(raw)) {
    return 'macos-arm64';
  }
  if (/(windows|win32|win64|wow64)/.test(raw)) {
    return 'windows-x86_64';
  }
  if (/(iphone|ipad|ipod)/.test(raw)) {
    return 'macos-arm64';
  }
  return 'linux-x86_64';
}

export function resolveHubDownloads(releases) {
  const stable = Array.isArray(releases)
    ? releases.filter(release => release && !release.draft && !release.prerelease)
    : [];
  const resolved = {};

  for (const platform of Object.keys(PLATFORMS)) {
    const hubPattern = new RegExp(`^unbound-hub-.+-${platform}\\.(tar\\.gz|zip)$`);
    const bundlePattern = new RegExp(`^unbound-${platform}\\.(tar\\.gz|zip)$`);
    let match = null;

    for (const release of stable) {
      const asset = (release.assets || []).find(item => item && hubPattern.test(item.name));
      if (asset?.browser_download_url) {
        match = { url: asset.browser_download_url, name: asset.name, tag: release.tag_name || '' };
        break;
      }
    }
    if (!match) {
      for (const release of stable) {
        const asset = (release.assets || []).find(item => item && bundlePattern.test(item.name));
        if (asset?.browser_download_url) {
          match = { url: asset.browser_download_url, name: asset.name, tag: release.tag_name || '' };
          break;
        }
      }
    }
    if (match) resolved[platform] = match;
  }
  return resolved;
}

function applyHubPlatform(platform, downloads = {}) {
  const info = PLATFORMS[platform] || PLATFORMS['linux-x86_64'];
  const primaryMatch = downloads[platform];

  for (const link of document.querySelectorAll('[data-hub-primary]')) {
    const label = link.querySelector('[data-hub-label]');
    const icon = link.querySelector('[data-hub-icon]');
    if (label) label.textContent = `Download Unbound Hub for ${info.label}`;
    if (icon) icon.className = `platform-icon ${info.iconClass}`;
    link.href = primaryMatch?.url || RELEASES_FALLBACK;
    if (primaryMatch?.name) {
      link.title = `Download ${primaryMatch.name}${primaryMatch.tag ? ` (${primaryMatch.tag})` : ''}`;
    }
  }

  for (const alts of document.querySelectorAll('[data-hub-alts]')) {
    for (const link of alts.querySelectorAll('[data-hub-os]')) {
      const os = link.getAttribute('data-hub-os');
      link.hidden = os === platform;
      const match = downloads[os];
      link.href = match?.url || RELEASES_FALLBACK;
      if (match?.name) {
        link.title = `Download ${match.name}${match.tag ? ` (${match.tag})` : ''}`;
      }
    }
  }
}

async function fetchHubDownloads() {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && Date.now() - parsed.ts < CACHE_TTL_MS && parsed.downloads) {
        return parsed.downloads;
      }
    }
  } catch { /* sessionStorage unavailable */ }

  try {
    const response = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) return {};
    const releases = await response.json();
    const downloads = resolveHubDownloads(releases);
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), downloads }));
    } catch { /* ignore storage quota errors */ }
    return downloads;
  } catch {
    return {};
  }
}

const currentPlatform = detectPlatform();
applyHubPlatform(currentPlatform);
fetchHubDownloads().then(downloads => {
  if (Object.keys(downloads).length > 0) applyHubPlatform(currentPlatform, downloads);
});
