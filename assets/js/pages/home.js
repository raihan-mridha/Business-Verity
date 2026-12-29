/**
 * Home page controller: human-checked profile cards, 5-tier score scale,
 * category filters, and hero search.
 */

const CRITERIA_NAMES = [
  'After-Sale Support',
  'Product Quality',
  'Value for Money',
  'Delivery',
  'Transparency',
  'Customer Service',
  'Refund Policy',
  'Reliability',
  'Ease of Use',
  'Security',
];

const PROFILES = [
  ['NC', 'Northstar Cloud', 'northstarcloud.io', 418, 'business', [9, 9.6, 9.2, 9.1, 9.4, 9.5, 8.9, 9.4, 9.2, 9.7]],
  ['KN', 'Kestrel Nomad', 'kestrelnomad.com', 286, 'product', [8.4, 9.1, 8.6, 8.5, 8.8, 9, 8.2, 8.7, 8.9, 8.8]],
  ['CE', 'CedarEdge Hosting', 'cedaredge.host', 194, 'business', [7.2, 7.8, 8, 7.1, 7.6, 7.9, 6.9, 7.7, 7.4, 7.4]],
  ['HM', 'Harbor Market', 'harbormarket.example', 241, 'business', [5, 5.8, 5.9, 4.6, 5.1, 5.3, 4.4, 5.2, 5.7, 5]],
  ['PD', 'PixelDock', 'pixeldock.example', 127, 'product', [2.6, 3.6, 3.4, 2.8, 2.9, 2.7, 2.4, 3.1, 3.8, 3.7]],
  ['LP', 'Lumen Pay', 'lumenpay.example', 88, 'product', [1.4, 1.9, 1.8, 1.5, 1.3, 1.6, 1.2, 1.9, 2.4, 2]],
];

/** [minScore, label, rangeText, description, visualLevel] */
const TIERS = [
  [9, 'Excellent', '9–10', 'Consistently strong across criteria', 9.5],
  [7, 'Good', '7–8.9', 'Reliable with only minor gaps', 8],
  [5, 'Average', '5–6.9', 'Covers the basics inconsistently', 6],
  [3, 'Below average', '3–4.9', 'Often falls short of expectations', 4],
  [0, 'Poor', '1–2.9', 'Major recurring issues reported', 2],
];

/**
 * Resolve tier tuple for a numeric 1–10 score.
 * @param {number} score
 */
function getTier(score) {
  return TIERS.find((tier) => score >= tier[0]) ?? TIERS[TIERS.length - 1];
}

/**
 * Create an HTML element with optional class and textContent.
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 * @returns {HTMLElement}
 */
function createEl(tag, className = '', text = '') {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

/**
 * Pick the one criterion worth showing on a preview: the highest for a business
 * that scores well, the lowest for one that does not.
 * @param {number[]} scores
 * @param {number} overall
 * @returns {{ caption: string, name: string, value: number }}
 */
function getKeyDetail(scores, overall) {
  const isStrong = overall >= 7;
  const value = isStrong ? Math.max(...scores) : Math.min(...scores);
  return {
    caption: isStrong ? 'Highest rated' : 'Lowest rated',
    name: CRITERIA_NAMES[scores.indexOf(value)],
    value,
  };
}

/**
 * Render all human-checked profile cards into `[data-profiles-grid]`.
 * @param {HTMLElement} grid
 */
function renderProfiles(grid) {
  grid.replaceChildren();

  for (const [initials, name, domain, reviewCount, type, scores] of PROFILES) {
    const overall = Math.round((scores.reduce((sum, val) => sum + val, 0) / scores.length) * 10) / 10;
    const tier = getTier(overall);
    const detail = getKeyDetail(scores, overall);

    const card = /** @type {HTMLAnchorElement} */ (createEl('a', 'card'));
    card.href = '#';
    card.dataset.card = '';
    card.dataset.type = type;
    card.dataset.name = `${name} ${domain}`.toLowerCase();

    /* Identity */
    const head = createEl('div', 'card__head');
    const logo = createEl('span', 'card__logo', initials);
    logo.setAttribute('aria-hidden', 'true');
    const info = createEl('div', 'card__info');
    info.append(createEl('h3', 'card__name', name), createEl('p', 'card__domain', domain));
    head.append(logo, info);

    /* Verdict with #00D797 score ring and #015255 score */
    const verdict = createEl('div', 'card__verdict');
    const ring = createEl('div', 'card__ring');
    ring.style.setProperty('--score', String(overall));
    ring.setAttribute('aria-hidden', 'true');
    ring.append(createEl('strong', 'card__score', overall.toFixed(1)));

    const summary = createEl('p', 'card__summary');
    summary.append(
      createEl('span', 'card__tier', `${String(tier[1])} · ${overall.toFixed(1)}/10`),
      createEl('span', 'card__reviews', `${reviewCount.toLocaleString('en-US')} reviews`),
    );
    verdict.append(ring, summary);

    /* Flat score fill bar (#015255) */
    const meter = createEl('div', 'card__meter');
    meter.setAttribute('aria-hidden', 'true');
    const meterFill = createEl('span', 'card__meter-fill');
    meterFill.style.setProperty('--score', String(overall));
    meter.append(meterFill);

    /* Single key criterion */
    const footer = createEl('p', 'card__detail');
    const keyScore = createEl('strong');
    keyScore.append(createEl('span', '', detail.name), createEl('span', '', detail.value.toFixed(1)));
    footer.append(createEl('span', '', detail.caption), keyScore);

    card.append(head, verdict, meter, footer);
    grid.append(card);
  }
}

/**
 * Render the 5-tier rating scale panel into `[data-scale-panel]`.
 * @param {HTMLElement} panel
 */
function renderScale(panel) {
  panel.replaceChildren();

  for (const tierTuple of [...TIERS].reverse()) {
    const item = createEl('li', 'scale__item');

    const bar = createEl('div', 'scale__bar');
    bar.setAttribute('aria-hidden', 'true');
    const fill = createEl('span', 'scale__bar-fill');
    fill.style.setProperty('--level', String(tierTuple[4]));
    bar.append(fill);

    item.append(
      bar,
      createEl('strong', 'scale__range', String(tierTuple[2])),
      createEl('h3', 'scale__label', String(tierTuple[1])),
      createEl('p', 'scale__desc', String(tierTuple[3])),
    );
    panel.append(item);
  }
}

function init() {
  const profilesSection = document.getElementById('profiles');
  const grid = /** @type {HTMLElement | null} */ (document.querySelector('[data-profiles-grid]'));
  const emptyMessage = /** @type {HTMLElement | null} */ (document.querySelector('[data-profiles-empty]'));
  const scalePanel = /** @type {HTMLElement | null} */ (document.querySelector('[data-scale-panel]'));
  const tabsRoot = /** @type {HTMLElement | null} */ (document.querySelector('[data-tabs]'));
  const filtersRoot = /** @type {HTMLElement | null} */ (document.querySelector('[data-profile-filters]'));
  const searchForm = /** @type {HTMLFormElement | null} */ (document.querySelector('[data-search-form]'));
  const searchSelect = /** @type {HTMLSelectElement | null} */ (document.querySelector('[data-search-select]'));
  const searchInput = /** @type {HTMLInputElement | null} */ (document.querySelector('[data-search-input]'));

  if (grid) renderProfiles(grid);
  if (scalePanel) renderScale(scalePanel);

  /**
   * Filter rendered profile cards by category and search query.
   * @param {string} type
   * @param {string} [query]
   */
  function applyFilter(type, query = '') {
    if (grid) {
      for (const card of grid.querySelectorAll('[data-card]')) {
        if (!(card instanceof HTMLElement)) continue;
        const matchesType = type === 'all' || card.dataset.type === type;
        const matchesQuery = (card.dataset.name ?? '').includes(query);
        card.hidden = !(matchesType && matchesQuery);
      }
      if (emptyMessage) {
        emptyMessage.hidden = Boolean(grid.querySelector('[data-card]:not([hidden])'));
        emptyMessage.textContent = emptyMessage.hidden ? '' : `No profiles match \u201c${query}\u201d yet.`;
      }
    }

    if (filtersRoot) {
      for (const btn of filtersRoot.querySelectorAll('[data-filter-type]')) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter-type') === type));
      }
    }
  }

  filtersRoot?.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    const filterBtn = target?.closest('[data-filter-type]');
    if (!filterBtn) return;
    applyFilter(filterBtn.getAttribute('data-filter-type') ?? 'all');
  });

  tabsRoot?.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    const tab = target?.closest('[data-tab]');
    if (!tab) return;

    for (const item of tabsRoot.querySelectorAll('[data-tab]')) {
      item.setAttribute('aria-pressed', String(item === tab));
    }
    if (searchInput) {
      searchInput.placeholder = tab.getAttribute('data-hint') ?? 'Search business or product';
    }
  });

  searchForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const type = searchSelect?.value ?? 'all';
    const query = (searchInput?.value ?? '').trim().toLowerCase();
    applyFilter(type, query);
    profilesSection?.scrollIntoView({ behavior: 'smooth' });
  });

  document.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    const placeholderLink = target?.closest('a[href="#"]');
    if (placeholderLink) {
      event.preventDefault();
    }
  });
}

init();
