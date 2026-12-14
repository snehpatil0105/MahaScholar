import { applicationStatus, match, type Answers, type Scheme } from './eligibility';
import { sourceCoverage } from './catalog-utils';
import { FIELDS, STATES_AND_UTS } from './fields';

export type SourceSnapshot = {
  url: string;
  scope: string;
  expectedIds: string[];
};

export type StatePortal = {
  id: string;
  state: string;
  name: string;
  url: string;
  expectedIds: string[];
};

const PROVIDER_LABELS: Record<Scheme['providerType'], string> = {
  central: 'Central government',
  state: 'State government',
  private: 'Private provider',
};

export function esc(value: unknown): string {
  return String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch]!,
  );
}

export function formatDate(value: string | null): string {
  if (!value) return 'Not verified';
  return new Date(`${value}T00:00:00+05:30`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export function safeLink(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password
      ? esc(parsed.href)
      : '#';
  } catch {
    return '#';
  }
}

export function renderField(key: string): string {
  const field = FIELDS[key];
  if (!field) return '';

  const control = field.options
    ? `<select id="answer-${key}" data-answer="${key}" aria-describedby="help-${key}">
        <option value="">${key === 'category' ? 'Prefer not to say / skip' : 'Not answered / not sure'}</option>
        ${field.options.map(([val, label]) => `<option value="${esc(val)}">${esc(label)}</option>`).join('')}
      </select>`
    : `<input id="answer-${key}" data-answer="${key}" type="number" min="0" max="${field.max ?? 100}" step="any" aria-describedby="help-${key}" inputmode="decimal">`;

  return `<div class="field">
    <label for="answer-${key}">${esc(field.label)}</label>
    <small id="help-${key}">${esc(field.help)}</small>
    ${control}
  </div>`;
}

function renderDetailReview(scheme: Scheme): string {
  const review = scheme.detailReview;
  const reviewSummary = review
    ? `<p class="detail-review"><strong>Verification:</strong> ${
        review.eligibility === 'complete'
          ? 'Recorded eligibility checked'
          : 'Eligibility partly checked'
      } · ${
        review.award === 'verified'
          ? 'Official award guidance recorded'
          : review.award === 'historical'
            ? 'Historical award rate — confirm current'
            : 'Award amount unverified'
      }.</p>${
        review.gaps.length
          ? `<ul>${review.gaps.map((gap) => `<li>${esc(gap)}</li>`).join('')}</ul>`
          : ''
      }`
    : '';

  const rulesList = (scheme.eligibility.rules ?? [])
    .map((rule) => {
      const scope = rule.appliesTo ? ` (${rule.appliesTo} only)` : '';
      const condition = rule.when
        ? ` (when ${esc(FIELDS[rule.when.field]?.label ?? rule.when.field)}${
            rule.when.values
              ? `: ${rule.when.values.map(esc).join(' / ')}`
              : rule.when.lt !== undefined
                ? ` is below ${rule.when.lt}`
                : ` is at least ${rule.when.gte}`
          })`
        : '';
      return `<li>${esc(rule.label)}${scope}${condition}</li>`;
    })
    .join('');

  return `${reviewSummary}<h4>Recorded eligibility criteria</h4><ul>${rulesList}</ul>`;
}

function isPortalRoot(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.pathname === '/' || parsed.pathname === '';
  } catch {
    return false;
  }
}

export function renderScholarshipCard(
  scheme: Scheme,
  answers: Answers,
  submitted: boolean,
  mode: 'fresh' | 'renewal',
): string {
  const status = applicationStatus(scheme, mode);
  const result = match(scheme, answers, mode);
  const windowInfo = scheme.applications[mode];

  const reasonBlock = submitted
    ? `<div class="match-reason ${result.state}">
        <strong>${
          result.state === 'match'
            ? 'Matches your answers'
            : result.state === 'excluded'
              ? 'Does not match these answers'
              : 'Check eligibility'
        }</strong>
        <ul>${(result.state === 'excluded'
          ? result.failed
          : result.state === 'check'
            ? result.checks
            : result.passed
        )
          .map((item) => `<li>${esc(item)}</li>`)
          .join('')}</ul>
      </div>`
    : `<p class="match-reason">${
        mode === 'fresh' && !windowInfo && scheme.applications.renewal
          ? 'This listing currently has a renewal window only.'
          : 'Click “View scholarship” for full criteria, or check your eligibility.'
      }</p>`;

  const levelsLabel = scheme.levelUnconfirmed
    ? 'Education level: confirm'
    : scheme.levels.map((l) => esc(l.charAt(0).toUpperCase() + l.slice(1))).join(' · ');

  const verifiedLabel =
    scheme.detailReview && !scheme.eligibility.complete
      ? 'Details partly checked'
      : scheme.verificationLevel === 'listing'
        ? 'Listing checked'
        : 'Recorded details checked';

  const directUrl = scheme.sourceUrl || scheme.applicationUrl;

  return `<article class="scholarship-card">
    <div class="card-top">
      <span class="provider-icon ${scheme.providerType}" aria-hidden="true">${scheme.providerType === 'private' ? '✦' : '▥'}</span>
      <span class="status ${status.key}">${esc(status.label)}</span>
    </div>
    <p class="card-provider">${esc(scheme.provider)} · ${PROVIDER_LABELS[scheme.providerType]}</p>
    <h3>${esc(scheme.name)}</h3>
    <p class="summary">${esc(scheme.summary)}</p>
    <div class="award">
      <strong>${esc(scheme.award.headline)}</strong>
      <span>${esc(scheme.academicYear ?? 'Year unverified')}</span>
    </div>
    <span class="level-tag">${levelsLabel}</span>
    <p class="deadline">${mode === 'fresh' ? 'Fresh' : 'Renewal'} deadline: <strong>${formatDate(windowInfo?.closes ?? null)}</strong></p>
    ${reasonBlock}
    <div class="card-links">
      <button type="button" class="view-scheme-btn" data-view-scheme="${esc(scheme.id)}">View scholarship</button>
      <a class="guideline-link" href="${safeLink(directUrl)}" target="_blank" rel="noopener noreferrer">${scheme.verificationLevel === 'listing' ? 'Official listing ↗' : 'Official scheme page ↗'}</a>
    </div>
    <p class="verified">${verifiedLabel} ${formatDate(scheme.lastVerified)} · Official source</p>
  </article>`;
}

export function renderSchemeModal(
  scheme: Scheme,
  answers: Answers,
  submitted: boolean,
  mode: 'fresh' | 'renewal',
): string {
  const status = applicationStatus(scheme, mode);
  const result = match(scheme, answers, mode);
  const sharedPortal = isPortalRoot(scheme.applicationUrl);

  const levelsLabel = scheme.levelUnconfirmed
    ? 'Education level: confirm'
    : scheme.levels.map((l) => esc(l.charAt(0).toUpperCase() + l.slice(1))).join(' · ');

  const matchBlock = submitted
    ? `<div class="match-reason ${result.state}">
        <strong>${
          result.state === 'match'
            ? 'Matches your answers'
            : result.state === 'excluded'
              ? 'Does not match these answers'
              : 'Check eligibility'
        }</strong>
        <ul>${(result.state === 'excluded'
          ? result.failed
          : result.state === 'check'
            ? result.checks
            : result.passed
        )
          .map((item) => `<li>${esc(item)}</li>`)
          .join('')}</ul>
      </div>`
    : '';

  return `<div class="scheme-modal-header">
      <div>
        <p class="card-provider">${esc(scheme.provider)} · ${PROVIDER_LABELS[scheme.providerType]}</p>
        <h2 id="scheme-dialog-title">${esc(scheme.name)}</h2>
      </div>
      <button type="button" id="close-scheme-dialog" class="subtle">Close</button>
    </div>
    <div class="scheme-modal-meta">
      <span class="status ${status.key}">${esc(status.label)}</span>
      <span class="level-tag">${levelsLabel}</span>
      <span class="scheme-year">${esc(scheme.academicYear ?? 'Year unverified')}</span>
    </div>
    <p class="summary">${esc(scheme.summary)}</p>
    <div class="award">
      <strong>${esc(scheme.award.headline)}</strong>
      <span>Verified ${formatDate(scheme.lastVerified)}</span>
    </div>
    <p class="scheme-award-details">${esc(scheme.award.details)}</p>
    ${matchBlock}
    <div class="scheme-modal-section">
      ${renderDetailReview(scheme)}
      ${scheme.eligibility.notes.map((note) => `<p>${esc(note)}</p>`).join('')}
    </div>
    <div class="scheme-modal-section">
      <h4>Application windows</h4>
      <p><strong>Fresh:</strong> ${formatDate(scheme.applications.fresh?.opens ?? null)} – ${formatDate(scheme.applications.fresh?.closes ?? null)}. ${esc(scheme.applications.fresh?.note ?? 'No fresh window verified.')}</p>
      <p><strong>Renewal:</strong> ${formatDate(scheme.applications.renewal?.opens ?? null)} – ${formatDate(scheme.applications.renewal?.closes ?? null)}. ${esc(scheme.applications.renewal?.note ?? 'No renewal window verified.')}</p>
    </div>
    <div class="scheme-modal-section">
      <h4>Official sources</h4>
      <ul class="scheme-sources">
        ${scheme.sources.map((src) => `<li><a href="${safeLink(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.supports)} ↗</a></li>`).join('')}
      </ul>
    </div>
    ${
      sharedPortal
        ? `<p class="scheme-portal-note">This provider uses a shared government portal for applications. Copy the exact scheme name below if you need to select it after logging in.</p>`
        : ''
    }
    <div class="scheme-modal-actions">
      <a class="primary scheme-action-link" href="${safeLink(scheme.sourceUrl)}" target="_blank" rel="noopener noreferrer">${scheme.verificationLevel === 'listing' ? 'Open official listing ↗' : 'Open official scheme page ↗'}</a>
      ${
        scheme.applicationUrl !== scheme.sourceUrl
          ? `<a class="secondary-btn scheme-action-link" href="${safeLink(scheme.applicationUrl)}" target="_blank" rel="noopener noreferrer">${sharedPortal ? 'Apply on official portal ↗' : 'Go to application page ↗'}</a>`
          : ''
      }
      ${
        sharedPortal
          ? `<button type="button" class="subtle" data-copy-name="${esc(scheme.name)}">Copy scheme name</button>`
          : ''
      }
    </div>`;
}

export function renderCoverageDetails(schemes: Scheme[], snapshots: SourceSnapshot[]): string {
  const snapshotHtml = snapshots
    .map((source) => {
      const report = sourceCoverage(schemes, source.expectedIds);
      return `<p><a href="${safeLink(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.scope)}</a>: ${report.present} of ${report.expected} named entries included from this checked snapshot. This does not establish current or nationwide completeness.</p>`;
    })
    .join('');

  const stateCoverageHtml = STATES_AND_UTS.map(
    (state) =>
      `<span>${esc(state)}: ${schemes.filter((s) => s.states?.includes(state)).length} region-specific listings</span>`,
  ).join('');

  return `${snapshotHtml}<h3>State / UT coverage</h3><div class="state-coverage">${stateCoverageHtml}</div>`;
}

export function renderPortalDirectory(portals: StatePortal[]): string {
  return portals
    .map(
      (portal) => `<article class="portal-card">
        <h3>${esc(portal.state)}</h3>
        <p>${esc(portal.name)}</p>
        <span>${portal.expectedIds.length} separate listing${portal.expectedIds.length === 1 ? '' : 's'} · coverage still partial</span>
        <div>
          <button type="button" data-browse-state="${esc(portal.state)}">View schemes</button>
          <a href="${safeLink(portal.url)}" target="_blank" rel="noopener noreferrer">Official portal</a>
        </div>
      </article>`,
    )
    .join('');
}
