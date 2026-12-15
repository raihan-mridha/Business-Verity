/**
 * Slim Single-Line 10-Criteria Ribbon Controller.
 * Quietly progresses 1 star at a time in primary brand mint (#00d797)
 * across all 10 review criteria, with subtle hover/tap inspection.
 */

const STEP_HOLD_MS = 2100;
const COMPLETE_HOLD_MS = 3500;
const RESUME_DELAY_MS = 1400;

/** @type {readonly string[]} */
const RIBBON_CRITERIA = Object.freeze([
  'As Advertised',
  'Refund Handling',
  'Transparency',
  'Business Longevity',
  'Delivery Speed',
  'Customer Treatment',
  'Value for Money',
  'After-Sale Support',
  'Checkout Experience',
  'Market Reputation',
]);

/**
 * Format 1–10 as a zero-padded ratio string (e.g. "03/10").
 * @param {number} step
 */
function formatStepCount(step) {
  return `${String(step).padStart(2, '0')}/10`;
}

/**
 * Initialize the single-line 10-criteria star ribbon if present.
 */
export function initRatingShowcase() {
  const root = /** @type {HTMLElement | null} */ (document.querySelector('[data-rating-showcase]'));
  if (!root) return;

  const strip = /** @type {HTMLElement | null} */ (root.querySelector('[data-star-strip]'));
  const countEl = /** @type {HTMLElement | null} */ (root.querySelector('[data-rating-score]'));
  const labelEl = /** @type {HTMLElement | null} */ (root.querySelector('[data-rating-label]'));
  const stars = /** @type {HTMLButtonElement[]} */ (
    Array.from(root.querySelectorAll('[data-star-index]'))
  );

  if (!strip || stars.length === 0) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentStep = 1;
  let isInteractive = false;
  let isInView = true;
  /** @type {number | null} */
  let timerId = null;

  function clearTimer() {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  }

  /**
   * Light stars 1..step in primary mint and softly cross-fade the criterion label.
   * @param {number} step
   * @param {{ animateLabel?: boolean }} [options]
   */
  function renderStep(step, { animateLabel = true } = {}) {
    const clamped = Math.max(1, Math.min(RIBBON_CRITERIA.length, step));
    currentStep = clamped;

    stars.forEach((star, index) => {
      star.dataset.lit = String(index + 1 <= clamped);
    });

    if (countEl) {
      countEl.textContent = formatStepCount(clamped);
    }

    if (labelEl) {
      labelEl.textContent = RIBBON_CRITERIA[clamped - 1];
      if (animateLabel && !reducedMotionQuery.matches) {
        labelEl.dataset.swap = 'false';
        void labelEl.offsetWidth;
        labelEl.dataset.swap = 'true';
      } else {
        labelEl.dataset.swap = 'false';
      }
    }
  }

  /**
   * Schedule the next calm single-star advance.
   */
  function scheduleAdvance() {
    clearTimer();
    if (isInteractive || !isInView || document.hidden || reducedMotionQuery.matches) {
      return;
    }

    const delay = currentStep === RIBBON_CRITERIA.length ? COMPLETE_HOLD_MS : STEP_HOLD_MS;
    timerId = window.setTimeout(() => {
      timerId = null;
      const nextStep = currentStep >= RIBBON_CRITERIA.length ? 1 : currentStep + 1;
      renderStep(nextStep);
      scheduleAdvance();
    }, delay);
  }

  /**
   * Start or resume the gentle 1 -> 10 progression.
   * @param {number} [startAt]
   */
  function start(startAt = 1) {
    clearTimer();
    if (reducedMotionQuery.matches) {
      renderStep(RIBBON_CRITERIA.length, { animateLabel: false });
      return;
    }
    if (isInteractive || !isInView || document.hidden) return;
    renderStep(startAt, { animateLabel: true });
    scheduleAdvance();
  }

  /**
   * Pause the cycle and show a specific criterion on hover, tap, or focus.
   * @param {number} index
   */
  function inspectStar(index) {
    if (index < 1 || index > stars.length) return;
    clearTimer();
    isInteractive = true;
    renderStep(index, { animateLabel: true });
  }

  /**
   * Resume gently from the inspected star once pointer/focus leaves.
   */
  function releaseInspection() {
    if (!isInteractive) return;
    isInteractive = false;
    clearTimer();
    if (reducedMotionQuery.matches) {
      renderStep(RIBBON_CRITERIA.length, { animateLabel: false });
      return;
    }
    timerId = window.setTimeout(() => {
      timerId = null;
      scheduleAdvance();
    }, RESUME_DELAY_MS);
  }

  strip.addEventListener('pointerover', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    const star = target?.closest('[data-star-index]');
    if (!star) return;
    inspectStar(Number(star.getAttribute('data-star-index')));
  });

  strip.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    const star = target?.closest('[data-star-index]');
    if (!star) return;
    inspectStar(Number(star.getAttribute('data-star-index')));
  });

  strip.addEventListener('focusin', (event) => {
    const target = /** @type {HTMLElement | null} */ (event.target);
    const star = target?.closest('[data-star-index]');
    if (!star) return;
    inspectStar(Number(star.getAttribute('data-star-index')));
  });

  strip.addEventListener('pointerleave', () => {
    releaseInspection();
  });

  strip.addEventListener('focusout', (event) => {
    const nextFocus = /** @type {Node | null} */ (event.relatedTarget);
    if (!nextFocus || !strip.contains(nextFocus)) {
      releaseInspection();
    }
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView) {
          scheduleAdvance();
        } else {
          clearTimer();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(root);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimer();
    } else if (!isInteractive && isInView) {
      scheduleAdvance();
    }
  });

  reducedMotionQuery.addEventListener('change', () => {
    start(1);
  });

  start(1);
}
