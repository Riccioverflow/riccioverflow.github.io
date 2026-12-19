(() => {
  'use strict';

  document.documentElement.classList.add('js');
  const menu = document.querySelector('.nav-toggle');
  const navigation = document.getElementById('site-navigation');
  function setMenu(open) {
    navigation?.classList.toggle('is-open', open);
    menu?.setAttribute('aria-expanded', String(open));
  }
  if (menu && navigation) {
    menu.addEventListener('click', event => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      setMenu(open);
      if (open && event.detail === 0) navigation.querySelector('a')?.focus();
    });
    navigation.addEventListener('click', event => {
      if (event.target.closest('a')) setMenu(false);
    });
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menu.focus();
      }
    });
  }

  const dialog = document.getElementById('site-search');
  const input = document.getElementById('site-search-input');
  const status = document.getElementById('search-status');
  const results = document.getElementById('search-results');
  const searchButton = document.querySelector('[data-open-search]');
  const closeButton = document.querySelector('[data-close-search]');
  const index = Array.isArray(window.SITE_SEARCH_INDEX) ? window.SITE_SEARCH_INDEX : [];
  const prefix = document.body.dataset.root || '';
  if (!dialog || !input || !results || !status || !searchButton || !closeButton) return;

  const normal = text => String(text || '').normalize('NFKD').replace(/\^(?=\d)/g, '').toLowerCase().replace(/\p{M}/gu, '');
  const records = index.map(entry => ({
    ...entry,
    normalizedTitle: normal(entry.title),
    normalizedText: normal(`${entry.category} ${entry.title} ${entry.text}`),
  }));

  function makeResult(record) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const category = document.createElement('span');
    category.className = 'search-category';
    category.textContent = record.category;
    link.href = prefix + record.path;
    link.append(category, document.createTextNode(record.title));
    link.addEventListener('click', () => {
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
    });
    item.append(link);
    return item;
  }

  function updateResults() {
    const query = normal(input.value).trim();
    results.replaceChildren();
    if (!query) {
      const pageEntries = records.filter(record => record.category === 'Page');
      status.textContent = 'Browse pages';
      results.append(...pageEntries.map(makeResult));
      return;
    }
    const terms = query.split(/\s+/);
    const matches = records.filter(record => terms.every(term => record.normalizedText.includes(term)));
    const score = record => {
      const titleMatches = terms.filter(term => record.normalizedTitle.includes(term)).length;
      return titleMatches * 10 + (record.normalizedTitle.includes(query) ? 15 : 0)
        + (record.category === 'Page' ? 0 : 1);
    };
    matches.sort((first, second) => score(second) - score(first));
    status.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'}` : 'No results found.';
    results.append(...matches.map(makeResult));
  }

  function openSearch() {
    if (dialog.open) return;
    setMenu(false);
    input.value = '';
    updateResults();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    input.focus();
  }

  function closeSearch() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    searchButton.focus();
  }

  searchButton.addEventListener('click', openSearch);
  closeButton.addEventListener('click', closeSearch);
  input.addEventListener('input', updateResults);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      results.querySelector('a')?.focus();
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeSearch();
  });
  dialog.addEventListener('close', () => searchButton.focus());
  window.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    }
  });
})();
