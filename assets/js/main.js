/**
 * Business Verity home page interactivity controller.
 * Uses data-* hooks, event delegation, native <dialog>, and root-absolute ES imports.
 */

import { BUSINESSES, CRITERIA, SCAM_REPORTS } from '/assets/js/data.js';
import { initRatingShowcase } from '/assets/js/rating-showcase.js';
import { computeReviewAverage } from '/assets/js/scoring.js';
import {
  renderBreakdownModal,
  renderRedFlagOptions,
  renderReviewFormCriteria,
  renderReviewSearchResults,
  renderScamSearchResults,
  showToast,
  updateLiveScorePreview,
} from '/assets/js/ui.js';

const SCOPE_LABELS = Object.freeze({
  all: 'All',
  businesses: 'Businesses',
  products: 'Products',
});

const state = {
  mode: /** @type {'reviews' | 'scam'} */ ('reviews'),
  scope: /** @type {'all' | 'businesses' | 'products'} */ ('all'),
};

const mobileNavQuery = window.matchMedia('(max-width: 68rem)');

const elements = {
  navbar: /** @type {HTMLElement | null} */ (document.querySelector('[data-navbar]')),
  navToggle: /** @type {HTMLButtonElement | null} */ (document.querySelector('[data-nav-toggle]')),
  navPanel: /** @type {HTMLElement | null} */ (document.querySelector('[data-nav-panel]')),
  switcher: document.querySelector('[data-search-switcher]'),
  searchForm: document.querySelector('[data-search-form]'),
  searchInput: /** @type {HTMLInputElement | null} */ (document.querySelector('[data-search-input]')),
  searchSubmitLabel: document.querySelector('[data-search-submit-label]'),
  dropdown: document.querySelector('[data-dropdown]'),
  dropdownTrigger: /** @type {HTMLButtonElement | null} */ (document.querySelector('[data-dropdown-trigger]')),
  dropdownLabel: document.querySelector('[data-dropdown-label]'),
  dropdownMenu: /** @type {HTMLElement | null} */ (document.querySelector('[data-dropdown-menu]')),
  resultsSection: /** @type {HTMLElement | null} */ (document.querySelector('[data-results-section]')),
  resultsPanel: /** @type {HTMLElement | null} */ (document.querySelector('[data-results-panel]')),
  breakdownDialog: /** @type {HTMLDialogElement | null} */ (document.querySelector('[data-modal="breakdown"]')),
  breakdownTitle: /** @type {HTMLElement | null} */ (document.querySelector('[data-breakdown-title]')),
  breakdownBody: /** @type {HTMLElement | null} */ (document.querySelector('[data-breakdown-body]')),
  reviewDialog: /** @type {HTMLDialogElement | null} */ (document.querySelector('[data-modal="review"]')),
  reviewForm: /** @type {HTMLFormElement | null} */ (document.querySelector('[data-review-form]')),
  reviewCriteriaList: /** @type {HTMLElement | null} */ (document.querySelector('[data-review-criteria]')),
  reviewRedFlagsList: /** @type {HTMLElement | null} */ (document.querySelector('[data-review-red-flags]')),
  reviewAutoScore: /** @type {HTMLElement | null} */ (document.querySelector('[data-review-auto-score]')),
  reviewEvidenceInput: /** @type {HTMLInputElement | null} */ (document.querySelector('[data-review-evidence]')),
  reviewEvidenceHint: /** @type {HTMLElement | null} */ (document.querySelector('[data-review-evidence-hint]')),
  scamDialog: /** @type {HTMLDialogElement | null} */ (document.querySelector('[data-modal="scam"]')),
  scamForm: /** @type {HTMLFormElement | null} */ (document.querySelector('[data-scam-form]')),
  toast: /** @type {HTMLElement | null} */ (document.querySelector('[data-toast]')),
};

/**
 * Sync the mobile navigation drawer open/closed state and accessibility attributes.
 * @param {boolean} open
 * @param {{ restoreFocus?: boolean }} [options]
 */
function setNavOpen(open, { restoreFocus = false } = {}) {
  if (!elements.navbar || !elements.navToggle || !elements.navPanel) return;
  const shouldOpen = Boolean(open) && mobileNavQuery.matches;
  elements.navbar.dataset.navOpen = String(shouldOpen);
  elements.navToggle.setAttribute('aria-expanded', String(shouldOpen));
  elements.navToggle.setAttribute(
    'aria-label',
    shouldOpen ? 'Close navigation menu' : 'Open navigation menu',
  );
  elements.navPanel.inert = mobileNavQuery.matches ? !shouldOpen : false;

  if (!shouldOpen && restoreFocus) {
    elements.navToggle.focus();
  }
}

/**
 * Toggle the mobile navigation drawer.
 */
function toggleNav() {
  if (!elements.navbar) return;
  const isOpen = elements.navbar.dataset.navOpen === 'true';
  setNavOpen(!isOpen);
}

/**
 * Close the mobile navigation drawer when crossing to desktop or on initial load.
 */
function syncNavForViewport() {
  setNavOpen(false);
}

/**
 * Close the custom scope dropdown menu.
 */
function closeDropdown() {
  if (!elements.dropdownTrigger || !elements.dropdownMenu) return;
  elements.dropdownTrigger.setAttribute('aria-expanded', 'false');
  elements.dropdownMenu.hidden = true;
}

/**
 * Toggle the custom scope dropdown menu.
 */
function toggleDropdown() {
  if (!elements.dropdownTrigger || !elements.dropdownMenu) return;
  const isOpen = elements.dropdownTrigger.getAttribute('aria-expanded') === 'true';
  elements.dropdownTrigger.setAttribute('aria-expanded', String(!isOpen));
  elements.dropdownMenu.hidden = isOpen;
}

/**
 * Update the active search scope ('all' | 'businesses' | 'products').
 * @param {'all' | 'businesses' | 'products'} scope
 */
function setScope(scope) {
  state.scope = scope;
  if (elements.dropdownLabel) {
    elements.dropdownLabel.textContent = SCOPE_LABELS[scope] ?? 'All';
  }
  if (elements.dropdownMenu) {
    for (const option of elements.dropdownMenu.querySelectorAll('[data-dropdown-option]')) {
      const isSelected = option.getAttribute('data-dropdown-option') === scope;
      option.setAttribute('aria-selected', String(isSelected));
    }
  }
  closeDropdown();
}

/**
 * Switch between 'reviews' and 'scam' search modes.
 * @param {'reviews' | 'scam'} mode
 */
function setSearchMode(mode) {
  state.mode = mode;

  if (elements.switcher) {
    for (const tab of elements.switcher.querySelectorAll('[data-search-mode]')) {
      const isActive = tab.getAttribute('data-search-mode') === mode;
      tab.setAttribute('aria-selected', String(isActive));
    }
  }

  if (elements.dropdown) {
    elements.dropdown.hidden = false;
    closeDropdown();
  }

  if (elements.searchInput) {
    elements.searchInput.placeholder =
      mode === 'scam'
        ? 'Check a domain, URL, or payment identifier...'
        : 'Search a business or product...';
  }

  if (elements.searchSubmitLabel) {
    elements.searchSubmitLabel.textContent = mode === 'scam' ? 'Check Scam' : 'Check Truth';
  }

  if (elements.resultsSection && !elements.resultsSection.hidden) {
    runSearch();
  }
}

/**
 * Execute search for the active mode with strict brand safety in scam mode.
 */
function runSearch() {
  if (!elements.resultsSection || !elements.resultsPanel || !elements.searchInput) return;

  const rawQuery = elements.searchInput.value.trim();
  const normalized = rawQuery.toLowerCase();
  elements.resultsSection.hidden = false;

  if (state.mode === 'scam') {
    const matches = normalized
      ? SCAM_REPORTS.filter((report) => {
          const scopeOk = state.scope === 'all' || !report.scope || report.scope === state.scope;
          const textOk =
            report.identifier.toLowerCase().includes(normalized) ||
            report.aliases.some((alias) => alias.toLowerCase().includes(normalized));
          return scopeOk && textOk;
        })
      : [];
    renderScamSearchResults(elements.resultsPanel, matches, rawQuery);
    return;
  }

  const matches = BUSINESSES.filter((business) => {
    const scopeOk = state.scope === 'all' || business.scope === state.scope;
    const textOk =
      !normalized ||
      business.name.toLowerCase().includes(normalized) ||
      business.subtitle.toLowerCase().includes(normalized) ||
      business.domain.toLowerCase().includes(normalized);
    return scopeOk && textOk;
  });

  renderReviewSearchResults(
    elements.resultsPanel,
    matches,
    rawQuery,
    SCOPE_LABELS[state.scope] ?? 'All',
  );
}

/**
 * Open the 10-criteria breakdown dialog for a business ID.
 * @param {string} businessId
 */
function openBreakdown(businessId) {
  if (!elements.breakdownDialog || !elements.breakdownBody || !elements.breakdownTitle) return;
  const business = BUSINESSES.find((item) => item.id === businessId);
  if (!business) return;

  renderBreakdownModal(elements.breakdownBody, elements.breakdownTitle, business);
  elements.breakdownDialog.showModal();
}

/**
 * Recalculate live automatic score inside the Write a Review modal.
 */
function syncReviewAutoScore() {
  if (!elements.reviewForm || !elements.reviewAutoScore) return;
  const ratings = {};

  for (const criterion of CRITERIA) {
    const input = /** @type {HTMLInputElement | null} */ (
      elements.reviewForm.querySelector(`[data-criterion-range="${criterion.id}"]`)
    );
    const output = elements.reviewForm.querySelector(`[data-criterion-output="${criterion.id}"]`);
    const value = Number(input?.value ?? 8);
    ratings[criterion.id] = value;
    if (output) {
      output.textContent = String(value);
    }
  }

  const average = computeReviewAverage(ratings);
  updateLiveScorePreview(elements.reviewAutoScore, average);
}

/**
 * Require evidence upload whenever at least one Red Flag is checked.
 */
function syncRedFlagEvidenceRequirement() {
  if (!elements.reviewForm || !elements.reviewEvidenceInput || !elements.reviewEvidenceHint) return;
  const checkedFlags = elements.reviewForm.querySelectorAll('[data-red-flag-input]:checked');
  const requiresEvidence = checkedFlags.length > 0;

  elements.reviewEvidenceInput.required = requiresEvidence;
  elements.reviewEvidenceHint.textContent = requiresEvidence
    ? `Evidence file required because ${checkedFlags.length} Red Flag(s) selected.`
    : 'Optional unless you select one or more Red Flags below.';
  elements.reviewEvidenceHint.dataset.required = String(requiresEvidence);
}

/**
 * Toggle a homepage pillar card with mutually exclusive accordion behavior.
 * @param {HTMLElement} cardEl
 */
function togglePillarCard(cardEl) {
  const isOpen = cardEl.dataset.open === 'true';
  for (const card of document.querySelectorAll('[data-pillar-card]')) {
    const nextOpen = card === cardEl && !isOpen;
    card.dataset.open = String(nextOpen);
    card.querySelector('[data-pillar-toggle]')?.setAttribute('aria-expanded', String(nextOpen));
  }
}

/**
 * Filter featured profile cards by scope ('all' | 'businesses' | 'products').
 * @param {'all' | 'businesses' | 'products'} filter
 */
function setProfileFilter(filter) {
  for (const btn of document.querySelectorAll('[data-profile-filter]')) {
    const isPressed = btn.getAttribute('data-profile-filter') === filter;
    btn.setAttribute('aria-pressed', String(isPressed));
  }

  for (const host of document.querySelectorAll('[data-profile-scope]')) {
    if (!(host instanceof HTMLElement)) continue;
    const scope = host.getAttribute('data-profile-scope');
    host.hidden = filter !== 'all' && scope !== filter;
  }
}

/**
 * Close all open homepage pillar cards.
 */
function closeAllPillarCards() {
  for (const card of document.querySelectorAll('[data-pillar-card][data-open="true"]')) {
    card.dataset.open = 'false';
    card.querySelector('[data-pillar-toggle]')?.setAttribute('aria-expanded', 'false');
  }
}

/**
 * Bind all delegated UI listeners cleanly.
 */
function init() {
  if (elements.reviewCriteriaList) {
    renderReviewFormCriteria(elements.reviewCriteriaList);
  }
  if (elements.reviewRedFlagsList) {
    renderRedFlagOptions(elements.reviewRedFlagsList);
  }
  syncReviewAutoScore();
  syncRedFlagEvidenceRequirement();
  syncNavForViewport();
  initRatingShowcase();
  mobileNavQuery.addEventListener('change', syncNavForViewport);

  /* Global click delegation using data-* hooks only */
  document.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    if (!target) return;

    if (target.closest('[data-nav-toggle]')) {
      toggleNav();
      return;
    }

    if (target.closest('[data-nav-backdrop]') || target.closest('[data-nav-link]')) {
      setNavOpen(false);
      return;
    }

    if (!target.closest('[data-navbar]') && elements.navbar?.dataset.navOpen === 'true') {
      setNavOpen(false);
    }

    const modeTab = target.closest('[data-search-mode]');
    if (modeTab) {
      const nextMode = modeTab.getAttribute('data-search-mode');
      if (nextMode === 'reviews' || nextMode === 'scam') {
        setSearchMode(nextMode);
      }
      return;
    }

    if (target.closest('[data-dropdown-trigger]')) {
      toggleDropdown();
      return;
    }

    const dropdownOption = target.closest('[data-dropdown-option]');
    if (dropdownOption) {
      const scope = dropdownOption.getAttribute('data-dropdown-option');
      if (scope === 'all' || scope === 'businesses' || scope === 'products') {
        setScope(scope);
      }
      return;
    }

    if (!target.closest('[data-dropdown]')) {
      closeDropdown();
    }

    const trendingBtn = target.closest('[data-trending-query]');
    if (trendingBtn) {
      const query = trendingBtn.getAttribute('data-trending-query') ?? '';
      if (elements.searchInput) {
        elements.searchInput.value = query;
      }
      if (state.scope !== 'all') {
        setScope('all');
      }
      if (state.mode !== 'reviews') {
        setSearchMode('reviews');
      }
      runSearch();
      return;
    }

    const pillarToggle = target.closest('[data-pillar-toggle]');
    if (pillarToggle) {
      const card = pillarToggle.closest('[data-pillar-card]');
      if (card instanceof HTMLElement) {
        togglePillarCard(card);
      }
      return;
    }

    const profileFilter = target.closest('[data-profile-filter]');
    if (profileFilter) {
      const nextFilter = profileFilter.getAttribute('data-profile-filter');
      if (nextFilter === 'all' || nextFilter === 'businesses' || nextFilter === 'products') {
        setProfileFilter(nextFilter);
      }
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.getAttribute('data-action');
    if (action === 'open-breakdown') {
      event.preventDefault();
      const businessId = actionEl.getAttribute('data-business-id');
      if (businessId) openBreakdown(businessId);
      return;
    }

    if (action === 'open-review') {
      event.preventDefault();
      setNavOpen(false);
      elements.reviewDialog?.showModal();
      return;
    }

    if (action === 'open-scam') {
      event.preventDefault();
      setNavOpen(false);
      elements.scamDialog?.showModal();
      return;
    }

    if (action === 'close-modal') {
      const dialog = actionEl.closest('dialog');
      dialog?.close();
      return;
    }

    if (action === 'focus-scam-search') {
      event.preventDefault();
      setSearchMode('scam');
      elements.searchInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      elements.searchInput?.focus({ preventScroll: true });
      return;
    }

    if (action === 'clear-search') {
      if (elements.searchInput) elements.searchInput.value = '';
      if (elements.resultsSection) elements.resultsSection.hidden = true;
      elements.resultsPanel?.replaceChildren();
    }
  });

  /* Backdrop click closes native <dialog> */
  document.addEventListener('click', (event) => {
    if (event.target instanceof HTMLDialogElement && event.target.open) {
      event.target.close();
    }
  });

  /* Escape closes custom dropdown and mobile nav drawer; Enter/Space activates clickable cards */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDropdown();
      closeAllPillarCards();
      if (elements.navbar?.dataset.navOpen === 'true') {
        setNavOpen(false, { restoreFocus: true });
      }
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      const target = /** @type {HTMLElement | null} */ (event.target);
      const card = target?.closest('[role="button"][data-action="open-breakdown"]');
      if (card) {
        event.preventDefault();
        const businessId = card.getAttribute('data-business-id');
        if (businessId) openBreakdown(businessId);
      }
    }
  });

  /* Hero search form submission */
  elements.searchForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    runSearch();
  });

  /* Review form live 10-criteria average & Red Flag evidence rule */
  elements.reviewForm?.addEventListener('input', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    if (target?.matches('[data-criterion-range]')) {
      syncReviewAutoScore();
    }
  });

  elements.reviewForm?.addEventListener('change', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    if (target?.matches('[data-red-flag-input]')) {
      syncRedFlagEvidenceRequirement();
    }
  });

  elements.reviewForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!elements.reviewForm) return;

    syncRedFlagEvidenceRequirement();
    if (!elements.reviewForm.reportValidity()) {
      return;
    }

    elements.reviewForm.reset();
    syncReviewAutoScore();
    syncRedFlagEvidenceRequirement();
    elements.reviewDialog?.close();
    showToast(elements.toast, 'Review queued for human moderation before publishing.');
  });

  /* Scam report submission (requires transaction proof) */
  elements.scamForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!elements.scamForm) return;

    if (!elements.scamForm.reportValidity()) {
      return;
    }

    elements.scamForm.reset();
    elements.scamDialog?.close();
    showToast(elements.toast, 'Scam report received. First reports enter private mediation first.');
  });
}

init();
