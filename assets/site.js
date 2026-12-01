import { demos } from './demos.js';
import { exampleMarkup } from './render.js';

const catalog = document.querySelector('.catalog-controls');
if (catalog) {
  const filters = [...catalog.querySelectorAll('[data-filter]')];
  const search = document.querySelector('#search');
  const cards = [...document.querySelectorAll('[data-category]')];
  const status = document.querySelector('#results-count');
  const empty = document.querySelector('#empty-state');
  const reset = document.querySelector('#reset');
  const url = new URL(window.location.href);
  const requestedCategory = url.searchParams.get('category');
  let category = filters.some(filter => filter.dataset.filter === requestedCategory) ? requestedCategory : 'all';
  search.value = url.searchParams.get('q') ?? '';

  function updateCatalog(writeUrl = true) {
    const query = search.value.trim();
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const text = card.dataset.search.toLowerCase();
      const matchesCategory = category === 'all' || card.dataset.category === category;
      card.hidden = !matchesCategory || !terms.every(term => text.includes(term));
      if (!card.hidden) shown += 1;
    }
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(category === filter.dataset.filter));
    }
    empty.hidden = shown !== 0;
    status.textContent = shown === cards.length ? 'Showing all ' + cards.length + ' projects'
      : 'Showing ' + shown + ' of ' + cards.length + ' projects';
    if (writeUrl) {
      const current = new URL(window.location.href);
      if (query) current.searchParams.set('q', query);
      else current.searchParams.delete('q');
      if (category !== 'all') current.searchParams.set('category', category);
      else current.searchParams.delete('category');
      history.replaceState(null, '', current);
    }
    const filterParams = new URLSearchParams();
    if (query) filterParams.set('q', query);
    if (category !== 'all') filterParams.set('category', category);
    const returnQuery = filterParams.toString();
    for (const card of cards) {
      const link = card.querySelector('a');
      link.search = returnQuery;
    }
  }

  filters.forEach(filter => filter.addEventListener('click', () => {
    category = filter.dataset.filter;
    updateCatalog();
  }));
  search.addEventListener('input', () => updateCatalog());
  reset.addEventListener('click', () => {
    category = 'all';
    search.value = '';
    updateCatalog();
    search.focus();
  });
  updateCatalog(false);
  catalog.hidden = false;
}

const spotlightButtons = [...document.querySelectorAll('[data-spotlight]')];
const spotlightPanels = [...document.querySelectorAll('[data-spotlight-panel]')];
spotlightButtons.forEach(button => button.addEventListener('click', () => {
  for (const option of spotlightButtons) option.setAttribute('aria-pressed', String(option === button));
  for (const panel of spotlightPanels) panel.hidden = panel.dataset.spotlightPanel !== button.dataset.spotlight;
}));

const walkthrough = document.querySelector('[data-project]');
if (walkthrough) {
  const scenario = document.querySelector('#scenario');
  const result = document.querySelector('#sample-result');
  const renderScenario = () => {
    result.innerHTML = exampleMarkup(demos[walkthrough.dataset.project](scenario.selectedIndex));
  };
  scenario.addEventListener('change', renderScenario);
  if (scenario.selectedIndex !== 0) renderScenario();

  const params = new URL(window.location.href).searchParams;
  const catalogParams = new URLSearchParams();
  for (const key of ['category', 'q']) {
    if (params.has(key)) catalogParams.set(key, params.get(key));
  }
  if (catalogParams.size) {
    for (const link of document.querySelectorAll('a[href$="#projects"]')) {
      link.search = catalogParams.toString();
    }
    document.querySelector('.next-project').search = catalogParams.toString();
  }
}
