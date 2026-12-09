const filterNav = document.querySelector('#equipment-filters');
const searchForm = document.querySelector('#equipment-search');
const searchInput = document.querySelector('#equipment-query');
const reset = document.querySelector('#reset-filters');
const count = document.querySelector('#equipment-count');
const grid = document.querySelector('#equipment-grid');
const empty = document.querySelector('#equipment-empty');
const emptyQuote = document.querySelector('#equipment-empty-quote');
const extra = document.querySelector('#equipment-extra');
const matchList = document.querySelector('#equipment-match-list');
const directory = document.querySelector('.equipment-directory');
const filters = [...filterNav.querySelectorAll('[data-filter]')];
const allowedCategories = new Set(filters.map((link) => link.dataset.filter));

function normalize(text) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е')
    .replace(/(\p{N})(\p{L})/gu, '$1 $2')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const cards = [...grid.querySelectorAll('[data-equipment-card]')].map((element) => ({
  element,
  category: element.dataset.category,
  search: normalize(`${element.textContent} ${element.dataset.keywords}`),
}));
const directoryEntries = [...directory.querySelectorAll('[data-directory-entry]')].map((element) => ({
  name: element.textContent.trim(),
  title: normalize(element.textContent),
  category: element.dataset.category,
  search: normalize(`${element.textContent} ${element.dataset.keywords}`),
}));

function readFilters() {
  const params = new URLSearchParams(location.search);
  const selected = params.get('category') || '';
  return {
    category: allowedCategories.has(selected) ? selected : '',
    query: (params.get('q') || '').slice(0, searchInput.maxLength),
  };
}

let current = readFilters();

function setQuoteTarget(link, name) {
  link.href = '#quote';
  link.dataset.request = 'description';
  link.dataset.product = name;
  link.setAttribute('aria-haspopup', 'dialog');
}

function renderDirectoryMatch(entry) {
  const item = document.createElement('li');
  const name = document.createElement('strong');
  name.textContent = entry.name;
  const link = document.createElement('a');
  link.className = 'text-link';
  setQuoteTarget(link, entry.name);
  link.textContent = 'Запросить КП';
  link.setAttribute('aria-label', `Запросить КП — ${entry.name}`);
  item.append(name, link);
  return item;
}

function render() {
  const { category, query } = current;
  if (searchInput.value !== query) searchInput.value = query;
  const terms = normalize(query).split(' ').filter(Boolean);
  const matches = (item) => (!category || item.category === category) && terms.every((term) => item.search.includes(term));
  const visible = cards.filter(matches);
  const shownCards = new Set(visible);
  for (const card of cards) card.element.hidden = !shownCards.has(card);

  const namedMatches = terms.length ? directoryEntries.filter((entry) => {
    const covered = visible.some((card) => card.category === entry.category && card.search.includes(entry.title));
    return matches(entry) && !covered;
  }) : [];
  matchList.replaceChildren(...namedMatches.map(renderDirectoryMatch));
  extra.hidden = !namedMatches.length;
  grid.hidden = !visible.length;
  const total = visible.length + namedMatches.length;
  empty.hidden = total > 0;
  setQuoteTarget(emptyQuote, query.trim());
  reset.hidden = !category && !query.trim();
  count.textContent = query.trim() || category ? `Найдено ${total}` : `В подборке ${total}`;

  for (const filter of filters) {
    if (filter.dataset.filter === category) filter.setAttribute('aria-current', 'true');
    else filter.removeAttribute('aria-current');
  }
}

function update(next, method) {
  const url = new URL(location.href);
  const query = next.query.trim();
  if (next.category) url.searchParams.set('category', next.category);
  else url.searchParams.delete('category');
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  url.hash = 'equipment';
  if (url.href !== location.href && location.protocol !== 'file:') history[method](null, '', url);
  current = next;
  render();
}

function plainClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

filterNav.addEventListener('click', (event) => {
  const filter = event.target.closest('[data-filter]');
  if (!filter || !plainClick(event)) return;
  event.preventDefault();
  update({ category: filter.dataset.filter, query: '' }, 'pushState');
});

searchInput.addEventListener('input', () => {
  update({ category: current.category, query: searchInput.value }, 'replaceState');
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  update({ category: current.category, query: searchInput.value }, 'pushState');
});

reset.addEventListener('click', () => {
  update({ category: '', query: '' }, 'pushState');
  searchInput.focus();
});

directory.addEventListener('click', (event) => {
  const item = event.target.closest('[data-directory-entry]');
  if (!item || !plainClick(event)) return;
  event.preventDefault();
  const destination = new URL(item.href);
  update({ category: item.dataset.category, query: destination.searchParams.get('q') || '' }, 'pushState');
  searchInput.focus({ preventScroll: true });
  document.querySelector('#equipment').scrollIntoView();
});

window.addEventListener('popstate', () => {
  current = readFilters();
  render();
});

render();
if (!location.hash && (current.category || current.query)) {
  window.addEventListener('load', () => document.querySelector('#equipment').scrollIntoView(), { once: true });
}
