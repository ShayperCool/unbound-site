const contents = [...document.querySelectorAll('aside nav a')].map(link => ({
  link, heading: document.getElementById(link.hash.slice(1))
}));

const rail = document.querySelector('aside');
let active;
function showCurrentSection() {
  if (!rail.offsetWidth) return;
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const top = rail.getBoundingClientRect().top;
  const current = atEnd ? contents.at(-1) : contents.findLast(({ heading }) => heading.getBoundingClientRect().top <= top);
  if (current === active) return;
  active?.link.removeAttribute('aria-current');
  current?.link.setAttribute('aria-current', 'location');
  active = current;
}

showCurrentSection();
window.addEventListener('scroll', showCurrentSection, { passive: true });
window.addEventListener('resize', showCurrentSection);

const filters = document.querySelector('.filters');
if (filters) {
  const search = filters.querySelector('input');
  const status = filters.querySelector('select');
  const result = document.querySelector('.result');
  const rows = [...document.querySelectorAll('#features tbody tr')];

  function filter() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const row of rows) {
      const [area, level, scope] = row.cells;
      const matches = (area.textContent + ' ' + scope.textContent).toLowerCase().includes(query);
      row.hidden = !matches || (status.value !== '' && status.value !== level.dataset.status);
      if (!row.hidden) count++;
    }
    result.textContent = count ? `Showing ${count} of ${rows.length} features` : 'No matches. Try a different term or reset the filters.';
    showCurrentSection();
  }

  search.addEventListener('input', filter);
  status.addEventListener('change', filter);
  filters.querySelector('button').addEventListener('click', () => {
    search.value = status.value = '';
    filter();
    search.focus();
  });
  filters.hidden = false;
  filter();
}
