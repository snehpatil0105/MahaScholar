import { applicationStatus, match, type Answers, type Scheme } from './eligibility';
import { inState, searchMatches } from './catalog-utils';
import {
  BASE_FIELD_KEYS,
  FIELDS,
  SAMPLE_PROFILE_VALUES,
  STATES_AND_UTS,
} from './fields';
import {
  esc,
  renderCoverageDetails,
  renderField,
  renderPortalDirectory,
  renderSchemeModal,
  renderScholarshipCard,
  type SourceSnapshot,
  type StatePortal,
} from './render';

const PAGE_SIZE = 24;
const EXCLUDED_PAGE_SIZE = 12;

const $ = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

let schemes: Scheme[] = [];
let answers: Answers = {};
let submitted = false;
let visibleLimit = PAGE_SIZE;
let excludedLimit = EXCLUDED_PAGE_SIZE;
let formTrigger: HTMLElement | null = null;
let searchTimer: number | undefined;

$('base-fields').innerHTML = BASE_FIELD_KEYS.map(renderField).join('');
$<HTMLSelectElement>('state-filter').innerHTML =
  '<option value="">All states / UTs</option>' +
  STATES_AND_UTS.map((state) => `<option value="${esc(state)}">${esc(state)}</option>`).join('');

function readAnswers(): Answers {
  const collected: Answers = {};
  document
    .querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-answer]')
    .forEach((el) => {
      if (!el.closest('[hidden]') && el.value !== '') {
        collected[el.dataset.answer!] = el.type === 'number' ? Number(el.value) : el.value;
      }
    });

  if (collected.income) {
    const [min, max] = String(collected.income).split(':').map(Number);
    collected.incomeMin = min;
    collected.incomeMax = max;
    delete collected.income;
  }

  return collected;
}

function syncFields(): void {
  const level = $<HTMLSelectElement>('answer-level').value;
  for (const key of ['class', 'course', 'year'] as const) {
    const fieldEl = $(`answer-${key}`).closest<HTMLElement>('.field');
    if (fieldEl) {
      fieldEl.hidden = key === 'class' ? level !== 'school' : !level || level === 'school';
    }
  }

  const previous = readAnswers();
  const relevant = schemes.filter(
    (scheme) =>
      (!level || scheme.levelUnconfirmed || scheme.levels.includes(level)) &&
      (!previous.state ||
        !scheme.states?.length ||
        scheme.states.includes(String(previous.state)) ||
        (scheme.eligibility.rules ?? []).every((rule) => rule.field !== 'state')),
  );

  const baseSet = new Set<string>(BASE_FIELD_KEYS);
  const extraKeys = [
    ...new Set(
      relevant.flatMap((scheme) =>
        (scheme.eligibility.rules ?? []).flatMap((rule) => [
          rule.field,
          ...(rule.when ? [rule.when.field] : []),
        ]),
      ),
    ),
  ].filter((key) => FIELDS[key] && !baseSet.has(key));

  $('extra-fields').innerHTML = extraKeys.map(renderField).join('');

  for (const key of extraKeys) {
    if (previous[key] !== undefined) {
      $<HTMLInputElement | HTMLSelectElement>(`answer-${key}`).value = String(previous[key]);
    }
  }
}

let schemeDialogTrigger: HTMLElement | null = null;

function jumpToScholarships(): void {
  $('scholarships').scrollIntoView({ behavior: 'smooth' });
  $('result-count').tabIndex = -1;
  $('result-count').focus({ preventScroll: true });
}

function openForm(): void {
  formTrigger = document.activeElement as HTMLElement | null;
  document.body.classList.add('form-open');
  $<HTMLDialogElement>('profile').showModal();
  $('answer-state').focus({ preventScroll: true });
}

function openSchemeDialog(schemeId: string): void {
  const scheme = schemes.find((s) => s.id === schemeId);
  if (!scheme) return;

  const mode = $<HTMLSelectElement>('application-mode').value as 'fresh' | 'renewal';
  schemeDialogTrigger = document.activeElement as HTMLElement | null;

  const container = $('scheme-dialog-content');
  container.innerHTML = renderSchemeModal(scheme, answers, submitted, mode);

  const dialog = $<HTMLDialogElement>('scheme-dialog');
  document.body.classList.add('form-open');
  dialog.showModal();

  document.getElementById('close-scheme-dialog')?.addEventListener('click', () => dialog.close());
  container.querySelector<HTMLButtonElement>('[data-copy-name]')?.addEventListener('click', (e) => {
    const button = e.currentTarget as HTMLButtonElement;
    const name = button.dataset.copyName ?? '';
    navigator.clipboard?.writeText(name).then(() => {
      button.textContent = 'Copied scheme name ✓';
      window.setTimeout(() => {
        button.textContent = 'Copy scheme name';
      }, 2000);
    });
  });

  document.getElementById('close-scheme-dialog')?.focus({ preventScroll: true });
}

function applySampleProfile(): void {
  const form = $<HTMLFormElement>('student-form');
  form.reset();

  for (const key of BASE_FIELD_KEYS) {
    const sampleValue = SAMPLE_PROFILE_VALUES[key];
    if (sampleValue !== undefined) {
      const el = document.getElementById(`answer-${key}`) as
        | HTMLInputElement
        | HTMLSelectElement
        | null;
      if (el) el.value = sampleValue;
    }
  }

  syncFields();

  for (const [key, value] of Object.entries(SAMPLE_PROFILE_VALUES)) {
    const el = document.getElementById(`answer-${key}`) as
      | HTMLInputElement
      | HTMLSelectElement
      | null;
    if (el) el.value = value;
  }

  answers = readAnswers();
  submitted = true;
  visibleLimit = PAGE_SIZE;
  excludedLimit = EXCLUDED_PAGE_SIZE;

  const dialog = $<HTMLDialogElement>('profile');
  if (dialog.open) dialog.close();

  render();
  $('scholarships').scrollIntoView({ behavior: 'smooth' });
  $('result-count').tabIndex = -1;
  $('result-count').focus({ preventScroll: true });
}

function resetFilters(): void {
  visibleLimit = PAGE_SIZE;
  excludedLimit = EXCLUDED_PAGE_SIZE;
  document.querySelectorAll<HTMLInputElement>('.filters input').forEach((input) => {
    if (input.type === 'checkbox') input.checked = false;
    else input.value = '';
  });
  $<HTMLSelectElement>('level-filter').value = '';
  $<HTMLSelectElement>('state-filter').value = '';
  $<HTMLSelectElement>('application-mode').value = 'fresh';
  render();
}

function render(): void {
  const providers = [
    ...document.querySelectorAll<HTMLInputElement>('input[name="provider"]:checked'),
  ].map((el) => el.value);
  const statuses = [
    ...document.querySelectorAll<HTMLInputElement>('input[name="status"]:checked'),
  ].map((el) => el.value);
  const level = $<HTMLSelectElement>('level-filter').value;
  const query = $<HTMLInputElement>('search').value.trim();
  const mode = $<HTMLSelectElement>('application-mode').value as 'fresh' | 'renewal';
  const state = $<HTMLSelectElement>('state-filter').value;
  const includeNational = $<HTMLInputElement>('include-national').checked;

  const filtered = schemes.filter(
    (scheme) =>
      (!providers.length || providers.includes(scheme.providerType)) &&
      (!level || scheme.levelUnconfirmed || scheme.levels.includes(level)) &&
      searchMatches(scheme, query) &&
      inState(scheme, state, includeNational) &&
      (!statuses.length || statuses.includes(applicationStatus(scheme, mode).key)),
  );

  const eligible = filtered.filter(
    (scheme) => !submitted || match(scheme, answers, mode).state !== 'excluded',
  );
  const excluded = filtered.filter(
    (scheme) => submitted && match(scheme, answers, mode).state === 'excluded',
  );

  const statusOrder: Record<string, number> = {
    open: 0,
    upcoming: 1,
    unknown: 2,
    closed: 3,
  };

  eligible.sort(
    (a, b) =>
      statusOrder[applicationStatus(a, mode).key] - statusOrder[applicationStatus(b, mode).key] ||
      a.name.localeCompare(b.name),
  );

  $('result-count').textContent = `${eligible.length} scholarship${
    eligible.length === 1 ? '' : 's'
  } ${submitted ? 'matching or to check' : 'to explore'}`;

  $('answer-banner').hidden = !submitted;
  $('answer-banner').textContent =
    'Personalized using your current answers. Missing or unverified conditions are shown below. A match never guarantees an award.';

  const sampleBtn = document.getElementById('toolbar-sample');
  if (sampleBtn) sampleBtn.hidden = submitted;

  $('results').innerHTML = eligible.length
    ? eligible
        .slice(0, visibleLimit)
        .map((scheme) => renderScholarshipCard(scheme, answers, submitted, mode))
        .join('')
    : `<div class="empty">
        <h3>No scholarships found for these filters.</h3>
        <p>Try resetting filters or adjusting your answers. Coverage is still growing; check the official directories below for schemes not yet listed.</p>
        <button class="primary" id="empty-reset">Reset filters</button>
      </div>`;

  const loadMoreBtn = $('load-more');
  loadMoreBtn.hidden = eligible.length <= visibleLimit;
  loadMoreBtn.textContent = `Show ${Math.min(
    PAGE_SIZE,
    eligible.length - visibleLimit,
  )} more listings (${Math.min(visibleLimit, eligible.length)} of ${eligible.length} shown)`;

  if (excluded.length) {
    const shownExcluded = excluded.slice(0, excludedLimit);
    const remainingExcluded = excluded.length - shownExcluded.length;
    $('results').insertAdjacentHTML(
      'beforeend',
      `<details class="excluded-list">
        <summary>${excluded.length} scheme${excluded.length === 1 ? ' does' : 's do'} not match your answers</summary>
        ${shownExcluded.map((scheme) => renderScholarshipCard(scheme, answers, submitted, mode)).join('')}
        ${
          remainingExcluded > 0
            ? `<button type="button" class="load-more" id="load-more-excluded">Show ${Math.min(
                EXCLUDED_PAGE_SIZE,
                remainingExcluded,
              )} more non-matching schemes (${shownExcluded.length} of ${excluded.length} shown)</button>`
            : ''
        }
      </details>`,
    );

    document.getElementById('load-more-excluded')?.addEventListener('click', () => {
      excludedLimit += EXCLUDED_PAGE_SIZE;
      render();
      const details = document.querySelector<HTMLDetailsElement>('.excluded-list');
      if (details) details.open = true;
    });
  }

  document.getElementById('empty-reset')?.addEventListener('click', resetFilters);
}

$('answer-level').addEventListener('change', syncFields);
$('answer-state').addEventListener('change', syncFields);

document
  .querySelectorAll('[data-find]')
  .forEach((btn) => btn.addEventListener('click', jumpToScholarships));
document
  .querySelectorAll('[data-check-eligibility]')
  .forEach((btn) => btn.addEventListener('click', openForm));
document
  .querySelectorAll('[data-sample-profile]')
  .forEach((btn) => btn.addEventListener('click', applySampleProfile));

$('results').addEventListener('click', (event) => {
  const target = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>(
    '[data-view-scheme]',
  );
  if (target?.dataset.viewScheme) {
    openSchemeDialog(target.dataset.viewScheme);
  }
});

$('scheme-dialog').addEventListener('close', () => {
  document.body.classList.remove('form-open');
  schemeDialogTrigger?.focus({ preventScroll: true });
});

$('scheme-dialog').addEventListener('click', (event) => {
  if (event.target === $('scheme-dialog')) {
    $<HTMLDialogElement>('scheme-dialog').close();
  }
});

$('close-profile').addEventListener('click', () => $<HTMLDialogElement>('profile').close());
$('profile').addEventListener('close', () => {
  document.body.classList.remove('form-open');
  formTrigger?.focus({ preventScroll: true });
});

$('student-form').addEventListener('submit', (event) => {
  event.preventDefault();
  answers = readAnswers();
  submitted = true;
  visibleLimit = PAGE_SIZE;
  excludedLimit = EXCLUDED_PAGE_SIZE;
  $<HTMLDialogElement>('profile').close();
  render();
  $('scholarships').scrollIntoView({ behavior: 'smooth' });
  $('result-count').tabIndex = -1;
  $('result-count').focus({ preventScroll: true });
});

$('clear-answers').addEventListener('click', () => {
  $<HTMLFormElement>('student-form').reset();
  answers = {};
  submitted = false;
  visibleLimit = PAGE_SIZE;
  excludedLimit = EXCLUDED_PAGE_SIZE;
  syncFields();
  render();
});

$('load-more').addEventListener('click', () => {
  visibleLimit += PAGE_SIZE;
  render();
});

$('reset-filters').addEventListener('click', resetFilters);

$('search').addEventListener('input', () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => {
    visibleLimit = PAGE_SIZE;
    render();
  }, 150);
});

document.querySelectorAll('.filters input:not(#search), .filters select').forEach((control) => {
  control.addEventListener('input', () => {
    visibleLimit = PAGE_SIZE;
    render();
  });
});

$('privacy-info').addEventListener('click', () => $<HTMLDialogElement>('info-dialog').showModal());
$('close-info').addEventListener('click', () => $<HTMLDialogElement>('info-dialog').close());

fetch('/catalog.json', { credentials: 'omit' })
  .then((response) => {
    if (!response.ok) throw new Error('Catalog unavailable');
    return response.json();
  })
  .then(
    (data: {
      schemaVersion: number;
      schemes: Scheme[];
      coverage?: { sourceSnapshots?: SourceSnapshot[]; statePortals?: StatePortal[] };
    }) => {
      if (data.schemaVersion !== 1 || !Array.isArray(data.schemes)) {
        throw new Error('Unsupported catalog');
      }

      schemes = data.schemes;
      $('catalog-count').textContent = `${schemes.length} scholarships & student-support listings`;
      $('info-catalog-count').textContent = `${schemes.length} catalog entries`;

      const listingCount = schemes.filter((s) => s.verificationLevel === 'listing').length;
      const centralCount = schemes.filter((s) => s.providerType === 'central').length;
      const stateCount = schemes.filter((s) => s.providerType === 'state').length;
      const privateCount = schemes.filter((s) => s.providerType === 'private').length;

      $('coverage-summary').textContent =
        `${schemes.length} named entries: ${centralCount} central, ${stateCount} state, and ${privateCount} private. ` +
        `${listingCount} are listing-only and need detailed verification.`;

      const snapshots = data.coverage?.sourceSnapshots ?? [];
      $('coverage-details').innerHTML = renderCoverageDetails(schemes, snapshots);

      const portals = data.coverage?.statePortals ?? [];
      $('portal-directory').innerHTML = renderPortalDirectory(portals);

      document
        .querySelectorAll<HTMLButtonElement>('[data-browse-state]')
        .forEach((button) => {
          button.addEventListener('click', () => {
            resetFilters();
            $<HTMLSelectElement>('state-filter').value = button.dataset.browseState!;
            document.querySelector<HTMLInputElement>(
              'input[name="provider"][value="state"]',
            )!.checked = true;
            render();
            $('scholarships').scrollIntoView({ behavior: 'smooth' });
            $('result-count').tabIndex = -1;
            $('result-count').focus({ preventScroll: true });
          });
        });

      syncFields();
      render();
    },
  )
  .catch(() => {
    $('result-count').textContent = 'The catalog could not load.';
    $('results').innerHTML = `<div class="empty">
      <h3>Scholarships are temporarily unavailable.</h3>
      <p>Please reload this page, or browse the National Scholarship Portal.</p>
      <a href="https://scholarships.gov.in/All-Scholarships" rel="noopener noreferrer">Visit the official NSP listing</a>
    </div>`;
  });
