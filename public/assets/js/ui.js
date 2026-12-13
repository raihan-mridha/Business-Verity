/**
 * Safe DOM rendering helpers for Business Verity search results,
 * 10-criteria breakdown modal, Red Flags, and review/scam forms.
 */

import { CRITERIA, RED_FLAGS } from '/assets/js/data.js';
import {
  computeBusinessBreakdown,
  computeReviewAverage,
  formatScore,
  getScoreTier,
} from '/assets/js/scoring.js';

const RED_FLAG_MAP = new Map(RED_FLAGS.map((flag) => [flag.id, flag]));
const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

/**
 * Create an element with optional class name and text content.
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 * @returns {HTMLElement}
 */
function createEl(tag, className = '', text = '') {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text) {
    el.textContent = text;
  }
  return el;
}

/**
 * Create an inline SVG <use> icon referencing our hidden icon sprite.
 * @param {string} symbolId
 * @param {string} [extraClass]
 * @returns {SVGSVGElement}
 */
function createIcon(symbolId, extraClass = '') {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', extraClass ? `icon ${extraClass}` : 'icon');
  svg.setAttribute('aria-hidden', 'true');

  const use = document.createElementNS(svgNS, 'use');
  use.setAttribute('href', `#${symbolId}`);
  svg.append(use);
  return svg;
}

/**
 * Format an ISO date string safely.
 * @param {string} isoDate
 * @returns {string}
 */
function formatDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? isoDate : DATE_FORMATTER.format(parsed);
}

/**
 * Render search results for Reviews & Ratings mode.
 * @param {HTMLElement} container
 * @param {import('/assets/js/data.js').BusinessProfile[]} matches
 * @param {string} query
 * @param {string} scopeLabel
 */
export function renderReviewSearchResults(container, matches, query, scopeLabel) {
  container.replaceChildren();

  const header = createEl('div', 'search-results__header');
  const title = createEl(
    'h2',
    'search-results__title',
    query
      ? `Reviews & Ratings for "${query}" (${scopeLabel})`
      : `Filtered Reviews & Ratings (${scopeLabel})`,
  );
  const clearBtn = createEl('button', 'btn btn--secondary search-results__clear', 'Clear search');
  clearBtn.type = 'button';
  clearBtn.dataset.action = 'clear-search';
  header.append(title, clearBtn);
  container.append(header);

  if (matches.length === 0) {
    const empty = createEl('div', 'search-empty');
    empty.append(
      createEl('p', 'search-empty__title', 'No matching profiles found'),
      createEl(
        'p',
        'search-empty__body',
        'No verified business or product profile matched that search yet. You can submit the first human-checked review.',
      ),
    );
    container.append(empty);
    return;
  }

  const list = createEl('div', 'search-results__list');
  for (const business of matches) {
    const breakdown = computeBusinessBreakdown(business.reviews);
    const row = createEl('article', 'search-hit');

    const info = createEl('div', 'search-hit__info');
    info.append(
      createEl('h3', 'search-hit__title', business.name),
      createEl(
        'p',
        'search-hit__meta',
        `${business.subtitle} · ${business.reviewsCount} reviews · ${business.verifiedProofPct}% verified proof`,
      ),
    );

    const actions = createEl('div', 'search-hit__actions');
    const scorePill = createEl(
      'span',
      `tier-pill tier-pill--${breakdown.tier.key}`,
      `${formatScore(breakdown.overall)}/10 · ${breakdown.tier.label}`,
    );
    const openBtn = createEl('button', 'btn btn--primary', 'View Breakdown');
    openBtn.type = 'button';
    openBtn.dataset.action = 'open-breakdown';
    openBtn.dataset.businessId = business.id;

    actions.append(scorePill, openBtn);
    row.append(info, actions);
    list.append(row);
  }

  container.append(list);
}

/**
 * Render strictly brand-safe Check for Scam results.
 * Never shows brand names or company logos; shows "No reports yet" when unmatched.
 * @param {HTMLElement} container
 * @param {import('/assets/js/data.js').ScamReportRecord[]} matches
 * @param {string} query
 */
export function renderScamSearchResults(container, matches, query) {
  container.replaceChildren();

  const header = createEl('div', 'search-results__header');
  const title = createEl('h2', 'search-results__title', 'Scam Lookup Results');
  const clearBtn = createEl('button', 'btn btn--secondary search-results__clear', 'Clear lookup');
  clearBtn.type = 'button';
  clearBtn.dataset.action = 'clear-search';
  header.append(title, clearBtn);
  container.append(header);

  const notice = createEl(
    'p',
    'search-results__notice',
    'Brand names and company logos are never displayed under Check for Scam. Results show verified published records by domain or transaction identifier only.',
  );
  container.append(notice);

  if (matches.length === 0) {
    const empty = createEl('div', 'scam-empty');
    empty.append(
      createEl('p', 'scam-empty__status', 'No reports yet'),
      createEl(
        'p',
        'scam-empty__body',
        query
          ? `No published scam reports match "${query}" right now. "No reports yet" is not a safety guarantee—always verify transaction terms independently.`
          : 'Enter a domain, wallet, or checkout identifier to check published scam reports.',
      ),
    );
    container.append(empty);
    return;
  }

  const list = createEl('div', 'search-results__list');
  for (const report of matches) {
    const card = createEl('article', 'scam-result');

    const top = createEl('div', 'scam-result__top');
    const identifier = createEl('h3', 'scam-result__id', report.identifier);
    const badge = createEl('span', 'scam-result__badge', report.status);
    top.append(identifier, badge);

    const meta = createEl(
      'p',
      'scam-result__meta',
      `${report.category} · Published ${formatDate(report.publishedDate)} · Reports: ${report.reportCount} · Outcome: ${report.refundOutcome}`,
    );
    const summary = createEl('p', 'scam-result__summary', report.summary);

    card.append(top, meta, summary);
    list.append(card);
  }

  container.append(list);
}

/**
 * Populate the native <dialog> 10-criteria breakdown modal for a business.
 * @param {HTMLElement} bodyEl
 * @param {HTMLElement} titleEl
 * @param {import('/assets/js/data.js').BusinessProfile} business
 */
export function renderBreakdownModal(bodyEl, titleEl, business) {
  const breakdown = computeBusinessBreakdown(business.reviews);
  titleEl.textContent = `${business.name} — 10-Criteria Breakdown`;
  bodyEl.replaceChildren();

  /* Summary header with automatic overall score + strongest / weakest highlights */
  const summary = createEl('section', 'breakdown-summary');

  const overallBox = createEl('div', 'breakdown-summary__score');
  const scoreValue = createEl(
    'p',
    `breakdown-summary__number breakdown-summary__number--${breakdown.tier.key}`,
    `${formatScore(breakdown.overall)}/10`,
  );
  const tierPill = createEl('span', `tier-pill tier-pill--${breakdown.tier.key}`);
  tierPill.append(createIcon('icon-star', 'icon--sm'), document.createTextNode(breakdown.tier.pillText));
  const autoNote = createEl(
    'p',
    'breakdown-summary__note',
    `Automatic average across 10 criteria · ${business.reviewsCount} reviews (${business.verifiedProofPct}% verified proof)`,
  );
  overallBox.append(scoreValue, tierPill, autoNote);

  const highlights = createEl('div', 'breakdown-summary__highlights');

  const strongCard = createEl('div', 'highlight-box highlight-box--strong');
  strongCard.append(
    createEl('span', 'highlight-box__eyebrow', 'Strongest Criterion'),
    createEl('strong', 'highlight-box__label', breakdown.strongest.label),
    createEl('span', 'highlight-box__score', `${formatScore(breakdown.strongest.average)}/10`),
  );

  const weakCard = createEl('div', 'highlight-box highlight-box--weak');
  weakCard.append(
    createEl('span', 'highlight-box__eyebrow', 'Weakest Criterion'),
    createEl('strong', 'highlight-box__label', breakdown.weakest.label),
    createEl('span', 'highlight-box__score', `${formatScore(breakdown.weakest.average)}/10`),
  );

  highlights.append(strongCard, weakCard);
  summary.append(overallBox, highlights);
  bodyEl.append(summary);

  /* Sorted 10-Criteria Averages (highest score first) */
  const criteriaSection = createEl('section', 'breakdown-section');
  criteriaSection.append(createEl('h3', 'breakdown-section__title', '10-Criteria Averages (Highest First)'));

  const criteriaList = createEl('ol', 'criteria-list');
  for (const item of breakdown.sortedCriteria) {
    const row = createEl('li', 'criteria-row');
    const meta = createEl('div', 'criteria-row__meta');
    meta.append(
      createEl('span', 'criteria-row__label', item.label),
      createEl('span', `criteria-row__value criteria-row__value--${item.tier.key}`, `${formatScore(item.average)}/10`),
    );

    const bar = document.createElement('progress');
    bar.className = `criteria-bar criteria-bar--${item.tier.key}`;
    bar.max = 10;
    bar.value = item.average;
    bar.setAttribute('aria-label', `${item.label}: ${formatScore(item.average)} out of 10`);

    row.append(meta, bar);
    criteriaList.append(row);
  }
  criteriaSection.append(criteriaList);
  bodyEl.append(criteriaSection);

  /* Human-Checked Reviews with expandable 10-criteria + User Claims Red Flags + Business Replies */
  const reviewsSection = createEl('section', 'breakdown-section');
  reviewsSection.append(createEl('h3', 'breakdown-section__title', 'Human-Checked Reviews'));

  const reviewsList = createEl('div', 'review-list');
  for (const review of business.reviews) {
    const avg = computeReviewAverage(review.ratings);
    const tier = getScoreTier(avg);
    const card = createEl('article', 'review-card');

    const head = createEl('div', 'review-card__head');
    const authorWrap = createEl('div', 'review-card__author-wrap');
    authorWrap.append(
      createEl('strong', 'review-card__author', review.author),
      createEl('span', 'review-card__date', formatDate(review.date)),
    );

    const scoreBadge = createEl('span', `tier-pill tier-pill--${tier.key}`);
    scoreBadge.append(createIcon('icon-star', 'icon--sm'), document.createTextNode(`${formatScore(avg)}/10`));
    head.append(authorWrap, scoreBadge);

    const badges = createEl('div', 'review-card__badges');
    if (review.humanChecked) {
      badges.append(createEl('span', 'meta-badge', 'Human Checked'));
    }
    if (review.verifiedProof && review.evidenceLabel) {
      badges.append(createEl('span', 'meta-badge', review.evidenceLabel));
    }

    const bodyText = createEl('p', 'review-card__text', review.text);
    card.append(head, badges, bodyText);

    /* Separate Evidence-Backed Red Flags: displayed strictly as "User Claims: X" */
    if (review.redFlags.length > 0) {
      const flagsWrap = createEl('div', 'review-card__flags');
      for (const flagId of review.redFlags) {
        const flagDef = RED_FLAG_MAP.get(flagId);
        if (!flagDef) continue;
        const flagBadge = createEl(
          'span',
          `flag-chip flag-chip--${flagDef.severity}`,
          `User Claims: ${flagDef.label}`,
        );
        flagsWrap.append(flagBadge);
      }
      card.append(flagsWrap);
    }

    /* Native <details> to expand all 10 individual ratings */
    const details = createEl('details', 'review-card__details');
    const summaryToggle = createEl('summary', 'review-card__summary', 'Show all 10 individual ratings');
    const grid = createEl('dl', 'review-card__ratings');

    for (const criterion of CRITERIA) {
      const ratingVal = review.ratings[criterion.id];
      const ratingTier = getScoreTier(ratingVal);
      const pair = createEl('div', 'review-card__rating-item');
      pair.append(
        createEl('dt', 'review-card__rating-label', criterion.label),
        createEl('dd', `review-card__rating-val review-card__rating-val--${ratingTier.key}`, `${ratingVal}/10`),
      );
      grid.append(pair);
    }
    details.append(summaryToggle, grid);
    card.append(details);

    /* Public Business Reply beneath the review */
    if (review.businessReply) {
      const reply = createEl('div', 'business-reply');
      reply.append(
        createEl(
          'p',
          'business-reply__head',
          `Public Reply from ${review.businessReply.author} · ${formatDate(review.businessReply.date)}`,
        ),
        createEl('p', 'business-reply__body', review.businessReply.text),
      );
      card.append(reply);
    }

    reviewsList.append(card);
  }

  reviewsSection.append(reviewsList);
  bodyEl.append(reviewsSection);
}

/**
 * Populate the Write-a-Review modal's 10 criteria inputs (1-10 range).
 * @param {HTMLElement} container
 */
export function renderReviewFormCriteria(container) {
  container.replaceChildren();
  for (const criterion of CRITERIA) {
    const row = createEl('div', 'criterion-input');
    const labelRow = createEl('div', 'criterion-input__head');

    const label = document.createElement('label');
    label.className = 'criterion-input__label';
    label.htmlFor = `crit-${criterion.id}`;
    label.textContent = criterion.label;

    const output = document.createElement('output');
    output.className = 'criterion-input__value';
    output.htmlFor = `crit-${criterion.id}`;
    output.dataset.criterionOutput = criterion.id;
    output.textContent = '8';

    labelRow.append(label, output);

    const input = document.createElement('input');
    input.id = `crit-${criterion.id}`;
    input.name = `criterion_${criterion.id}`;
    input.type = 'range';
    input.min = '1';
    input.max = '10';
    input.step = '1';
    input.value = '8';
    input.className = 'criterion-input__range';
    input.dataset.criterionRange = criterion.id;

    row.append(labelRow, input);
    container.append(row);
  }
}

/**
 * Populate the optional 10 Red Flag checkboxes on the review form.
 * @param {HTMLElement} container
 */
export function renderRedFlagOptions(container) {
  container.replaceChildren();
  for (const flag of RED_FLAGS) {
    const label = createEl('label', `flag-option flag-option--${flag.severity}`);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'redFlags';
    checkbox.value = flag.id;
    checkbox.className = 'flag-option__input';
    checkbox.dataset.redFlagInput = flag.id;

    const text = createEl('span', 'flag-option__label', flag.label);
    label.append(checkbox, text);
    container.append(label);
  }
}

/**
 * Update the live automatic overall score preview inside the review form.
 * @param {HTMLElement} badgeEl
 * @param {number} score
 */
export function updateLiveScorePreview(badgeEl, score) {
  const tier = getScoreTier(score);
  badgeEl.className = `tier-pill tier-pill--${tier.key}`;
  badgeEl.textContent = `${formatScore(score)}/10 · ${tier.label} (Auto)`;
}

/**
 * Display a brief non-blocking toast notification.
 * @param {HTMLElement | null} toastEl
 * @param {string} message
 */
export function showToast(toastEl, message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  toastEl.dataset.open = 'true';

  window.clearTimeout(Number(toastEl.dataset.timerId || 0));
  const timerId = window.setTimeout(() => {
    toastEl.dataset.open = 'false';
    toastEl.hidden = true;
  }, 4200);
  toastEl.dataset.timerId = String(timerId);
}
