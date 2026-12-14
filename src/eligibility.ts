export type Rule = {
  field: string;
  op: 'in' | 'lte' | 'lt' | 'gte' | 'eq' | 'unknown';
  value?: string | number | string[];
  label: string;
  appliesTo?: 'fresh' | 'renewal';
  when?: {
    field: string;
    values?: string[];
    lt?: number;
    gte?: number;
  };
};

export type DetailReview = {
  checkedAt: string;
  eligibility: 'partial' | 'complete' | 'unknown';
  award: 'verified' | 'historical' | 'unknown';
  freshDates: 'verified' | 'historical' | 'unknown';
  renewalDates: 'verified' | 'historical' | 'unknown';
  gaps: string[];
};

export type Window = {
  opens: string | null;
  closes: string | null;
  status?: 'open' | 'closed' | 'unknown';
  note?: string;
};

export type Scheme = {
  id: string;
  name: string;
  provider: string;
  providerType: 'central' | 'state' | 'private';
  academicYear: string | null;
  levels: string[];
  summary: string;
  award: { headline: string; details: string };
  applications: { fresh: Window | null; renewal: Window | null };
  eligibility: { rules: Rule[] | null; complete: boolean; notes: string[] };
  sourceUrl: string;
  applicationUrl: string;
  lastVerified: string;
  sources: { url: string; supports: string }[];
  states?: string[];
  aliases?: string[];
  levelUnconfirmed?: boolean;
  verificationLevel?: 'listing' | 'details';
  portalId?: string;
  detailReview?: DetailReview;
};

export type Answers = Record<string, string | number | undefined> & {
  incomeMin?: number;
  incomeMax?: number;
};

export type MatchResult = {
  state: 'match' | 'check' | 'excluded';
  checks: string[];
  passed: string[];
  failed: string[];
};

export function match(
  scheme: Scheme,
  answers: Answers,
  mode: 'fresh' | 'renewal' = 'fresh',
): MatchResult {
  const checks: string[] = [];
  const passed: string[] = [];
  const failed: string[] = [];

  if (!scheme.eligibility.rules?.length) {
    checks.push('Eligibility rules have not been verified. Read the official guidelines.');
  }

  for (const rule of scheme.eligibility.rules ?? []) {
    if (rule.appliesTo && rule.appliesTo !== mode) continue;

    if (rule.when) {
      const condition = answers[rule.when.field];
      if (
        condition === undefined ||
        condition === '' ||
        (!rule.when.values && !Number.isFinite(Number(condition)))
      ) {
        checks.push(`${rule.label} — an answer is needed to determine whether this condition applies.`);
        continue;
      }

      const applies = rule.when.values
        ? rule.when.values.includes(String(condition))
        : rule.when.lt !== undefined
          ? Number(condition) < rule.when.lt
          : Number(condition) >= Number(rule.when.gte);

      if (!applies) continue;
    }

    if (rule.op === 'unknown') {
      checks.push(rule.label);
      continue;
    }

    if (rule.field === 'income') {
      const min = answers.incomeMin;
      const max = answers.incomeMax;
      const cutoff = Number(rule.value);

      if (min === undefined || max === undefined) {
        checks.push(`${rule.label} — add your income range.`);
        continue;
      }

      const inclusive = rule.op === 'lte';
      if (inclusive ? min > cutoff : min >= cutoff) {
        failed.push(rule.label);
      } else if (inclusive ? max <= cutoff : max < cutoff) {
        passed.push(rule.label);
      } else {
        checks.push(`${rule.label} — your range crosses this cutoff; check your exact annual income.`);
      }
      continue;
    }

    const value = answers[rule.field];
    if (value === undefined || value === '') {
      checks.push(`${rule.label} — answer not provided.`);
      continue;
    }

    const ok =
      rule.op === 'in'
        ? (rule.value as string[]).includes(String(value))
        : rule.op === 'eq'
          ? String(value) === String(rule.value)
          : rule.op === 'gte'
            ? Number(value) >= Number(rule.value)
            : rule.op === 'lte'
              ? Number(value) <= Number(rule.value)
              : rule.op === 'lt'
                ? Number(value) < Number(rule.value)
                : false;

    (ok ? passed : failed).push(rule.label);
  }

  if (!scheme.eligibility.complete) {
    checks.push('Some official conditions remain unverified; confirm the exceptions in the guidelines.');
  }

  if (mode === 'renewal') {
    checks.push(
      'Renewal needs an existing award and scheme-specific academic progress. Confirm these with the provider.',
    );
  }

  return {
    state: failed.length ? 'excluded' : checks.length ? 'check' : 'match',
    checks,
    passed,
    failed,
  };
}

export function applicationStatus(
  scheme: Scheme,
  mode: 'fresh' | 'renewal',
  today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date()),
): { key: 'open' | 'upcoming' | 'closed' | 'unknown'; label: string } {
  const windowInfo = scheme.applications[mode];
  if (!windowInfo) {
    return {
      key: 'unknown',
      label:
        mode === 'fresh' && scheme.applications.renewal
          ? 'Renewal only · fresh dates unknown'
          : 'Dates to confirm',
    };
  }

  if (windowInfo.status === 'closed' || (windowInfo.closes && windowInfo.closes < today)) {
    return { key: 'closed', label: 'Applications closed' };
  }

  if (windowInfo.opens && windowInfo.opens > today) {
    return { key: 'upcoming', label: 'Opens soon' };
  }

  if (windowInfo.status === 'open' && windowInfo.closes && today >= scheme.lastVerified) {
    return { key: 'open', label: 'Open now' };
  }

  if (
    windowInfo.opens &&
    windowInfo.closes &&
    windowInfo.opens <= today &&
    windowInfo.closes >= today
  ) {
    return { key: 'open', label: 'Open now' };
  }

  return { key: 'unknown', label: 'Dates to confirm' };
}
