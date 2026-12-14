import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import type { Scheme } from '../src/eligibility';

type Catalog = {
  schemaVersion: number;
  updatedAt: string;
  schemes: Scheme[];
  coverage?: {
    exhaustive: boolean;
    sourceSnapshots: { id: string; url: string; expectedIds: string[] }[];
    statePortals?: {
      id: string;
      state: string;
      name: string;
      url: string;
      source: string;
      expectedIds: string[];
      exhaustive: boolean;
    }[];
  };
};

const ALLOWED_HOSTS = new Set<string>([
  'scholarships.gov.in',
  'www.education.gov.in',
  'www.pib.gov.in',
  'www.dsel-education.gov.in',
  'www.ugc.gov.in',
  'socialjustice.gov.in',
  'socialwelfare.maharashtra.gov.in',
  'mahadbt.maharashtra.gov.in',
  'mahadbt2.maharashtra.gov.in',
  'scholarships.reliancefoundation.org',
  'www.sbiashascholarship.co.in',
  'svmcm.wb.gov.in',
  'dhe.odisha.gov.in',
  'scholarship.odisha.gov.in',
  'pmsonline.bihar.gov.in',
  'telanganaepass.cgg.gov.in',
  'www.cuj.ac.in',
  'ekalyan.cgg.gov.in',
  'banaskantha.nic.in',
  'www.digitalgujarat.gov.in',
  'scholarship.rajasthan.gov.in',
  'v.hdfc.bank.in',
  'www.adityabirlascholars.net',
  'jntataendowment.org',
  'app.sitaramjindalfoundation.org',
  'www.sitaramjindalfoundation.org',
  'education.nagaland.gov.in',
  'www.vidyadhan.org',
  'scholarship.kcmet.org',
  'www.swamidayanand.org',
  'harchhatravratti.highereduhry.ac.in',
  'sje.gujarat.gov.in',
  'www.oasis.wb.gov.in',
  'wb.gov.in',
  'howrah.gov.in',
  'www.wbmdfcscholarship.in',
  'ssepd.odisha.gov.in',
  'jnanabhumi.ap.gov.in',
  'jnanabhumiexams.apcfss.in',
  'scstpmsonline.bihar.gov.in',
  'www.cgg.gov.in',
  'apdhte.nic.in',
  'directorateofhighereducation.assam.gov.in',
  'postmatric-scholarship.cg.nic.in',
  'dhe.goa.gov.in',
  'education.hp.gov.in',
  'chamrajnagar.nic.in',
  'collegiateedu.kerala.gov.in',
  'hescholarship.mp.gov.in',
  'informatics.nic.in',
  'manipurobcsc.mn.gov.in',
  'megeducation.gov.in',
  'msb.mizoram.gov.in',
  'scholarship.nagaland.gov.in',
  'highereducation.nagaland.gov.in',
  'www.sikkim.gov.in',
  'www.bcmbcmw.tn.gov.in',
  'scholarship.up.gov.in',
  'upidadv.up.gov.in',
  'socialwelfare.uk.gov.in',
  'anieseva.andamannicobar.gov.in',
  'chdeducation.gov.in',
  'edistrict.delhi.gov.in',
  'scstwelfare.delhi.gov.in',
  'samba.gov.in',
  'helphub.ladakh.gov.in',
  'schooledn.py.gov.in',
  'bursary.dhe.goa.gov.in',
  'cdnbbsr.s3waas.gov.in',
  'cg.rajasthan.gov.in',
  'dip.goa.gov.in',
  'dme.mponline.gov.in',
  'goaprintingpress.gov.in',
  'khargone.nic.in',
  'kla.kar.nic.in',
  'megedistrict.gov.in',
  'meghalayaone.gov.in',
  'serviceonline.gov.in',
  'tribal.nic.in',
  'www.megeducation.gov.in',
  'www.nitiforstates.gov.in',
  'highereducation.assam.gov.in',
  'bcwd.karnataka.gov.in',
  'ssp.postmatric.karnataka.gov.in',
  'www.dhe.goa.gov.in',
  'www.medhavikalyan.mp.gov.in',
]);

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

export function validate(catalog: Catalog): Catalog {
  assert(
    catalog.schemaVersion === 1 && Array.isArray(catalog.schemes) && catalog.schemes.length > 0,
    'Unsupported / empty catalog',
  );
  assert(/^\d{4}-\d{2}-\d{2}$/.test(catalog.updatedAt), 'Catalog date required');

  const ids = new Set<string>();

  for (const s of catalog.schemes) {
    assert(/^[a-z0-9-]+$/.test(s.id) && !ids.has(s.id), `Invalid / duplicate ID: ${s.id}`);
    ids.add(s.id);

    for (const key of [
      'name',
      'provider',
      'summary',
      'sourceUrl',
      'applicationUrl',
      'lastVerified',
    ] as const) {
      assert(typeof s[key] === 'string' && s[key].length > 0, `Missing ${key}`);
    }

    assert(['central', 'state', 'private'].includes(s.providerType), 'Invalid provider type');
    assert(
      s.academicYear === null || /^\d{4}-\d{2}$/.test(s.academicYear),
      'Invalid academic year',
    );
    assert(
      s.levels.length &&
        s.levels.every((l) =>
          ['school', 'diploma', 'undergraduate', 'postgraduate', 'research'].includes(l),
        ),
      'Invalid levels',
    );
    assert(s.award?.headline && s.award?.details, 'Missing award details');
    assert(
      typeof s.eligibility.complete === 'boolean' && Array.isArray(s.eligibility.notes),
      'Invalid eligibility',
    );
    assert(!s.eligibility.complete || !!s.eligibility.rules?.length, 'Complete eligibility needs rules');

    for (const r of s.eligibility.rules ?? []) {
      if (r.when) {
        assert(
          typeof r.when.field === 'string' &&
            r.when.field.length > 0 &&
            [r.when.values, r.when.lt, r.when.gte].filter((v) => v !== undefined).length === 1 &&
            (r.when.values
              ? Array.isArray(r.when.values) &&
                r.when.values.length > 0 &&
                r.when.values.every((v) => typeof v === 'string')
              : Number.isFinite(r.when.lt ?? r.when.gte)),
          'Invalid conditional rule',
        );
      }
      assert(
        ['in', 'lte', 'lt', 'gte', 'eq', 'unknown'].includes(r.op) && r.field && r.label,
        'Invalid eligibility rule',
      );
      if (r.op === 'in') {
        assert(Array.isArray(r.value) && r.value.length > 0, 'Invalid in rule');
      } else if (['lt', 'lte', 'gte'].includes(r.op)) {
        assert(
          typeof r.value === 'number' && Number.isFinite(r.value),
          'Numeric rule needs finite number',
        );
      } else if (r.op === 'eq') {
        assert(['string', 'number'].includes(typeof r.value), 'Equality rule needs value');
      }
    }

    for (const mode of ['fresh', 'renewal'] as const) {
      const w = s.applications[mode];
      assert(w === null || typeof w === 'object', 'Missing application mode');
      if (w) {
        for (const d of [w.opens, w.closes]) {
          assert(
            d === null || (/^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d))),
            'Invalid date',
          );
        }
        assert(!w.opens || !w.closes || w.opens <= w.closes, 'Closing before opening');
        assert(!w.status || ['open', 'closed', 'unknown'].includes(w.status), 'Invalid window status');
      }
    }

    assert(/^\d{4}-\d{2}-\d{2}$/.test(s.lastVerified), 'Invalid verification date');
    assert(s.sources.length > 0, 'Sources required');

    for (const url of [s.sourceUrl, s.applicationUrl, ...s.sources.map((x) => x.url)]) {
      const u = new URL(url);
      assert(
        u.protocol === 'https:' && !u.username && !u.password && ALLOWED_HOSTS.has(u.hostname),
        `Unapproved external link: ${url}`,
      );
    }
  }

  for (const s of catalog.schemes) {
    assert(
      !s.verificationLevel || ['listing', 'details'].includes(s.verificationLevel),
      'Invalid verification level',
    );
    assert(
      !s.states || (Array.isArray(s.states) && s.states.every((v) => typeof v === 'string')),
      'Invalid domicile scope',
    );
    assert(
      !s.aliases || (Array.isArray(s.aliases) && s.aliases.every((v) => typeof v === 'string')),
      'Invalid aliases',
    );
    if (s.verificationLevel === 'listing') {
      assert(!s.eligibility.complete, 'Listing-only record cannot claim full eligibility verification');
    }
    for (const r of s.eligibility.rules ?? []) {
      assert(!r.appliesTo || ['fresh', 'renewal'].includes(r.appliesTo), 'Invalid application scope');
    }
  }

  if (catalog.coverage) {
    assert(catalog.coverage.exhaustive === false, 'Exhaustive coverage is not established');
    for (const source of catalog.coverage.sourceSnapshots) {
      assert(
        source.expectedIds.length === new Set(source.expectedIds).size,
        'Duplicate source inventory ID',
      );
      for (const id of source.expectedIds) {
        assert(ids.has(id), `Missing source inventory entry: ${id}`);
      }
    }
  }

  if (catalog.coverage?.statePortals) {
    const portalIds = new Set<string>();
    for (const p of catalog.coverage.statePortals) {
      assert(p.id && !portalIds.has(p.id), 'Duplicate state portal');
      portalIds.add(p.id);
      assert(p.state && p.name && p.exhaustive === false, 'Invalid portal coverage');

      for (const url of [p.url, p.source]) {
        const u = new URL(url);
        assert(u.protocol === 'https:' && ALLOWED_HOSTS.has(u.hostname), 'Unapproved portal link');
      }

      const actual = catalog.schemes
        .filter((s) => s.portalId === p.id)
        .map((s) => s.id)
        .sort();
      assert(
        JSON.stringify(actual) === JSON.stringify([...p.expectedIds].sort()),
        `Portal inventory mismatch: ${p.id}`,
      );

      for (const s of catalog.schemes.filter((s) => s.portalId === p.id)) {
        assert(
          s.providerType === 'state' && s.states?.includes(p.state),
          'Incorrect state portal assignment',
        );
      }
    }
    for (const s of catalog.schemes) {
      assert(!s.portalId || portalIds.has(s.portalId), 'Unknown state portal');
    }
  }

  for (const s of catalog.schemes) {
    for (const w of Object.values(s.applications)) {
      if (w?.status === 'open') {
        assert(w.closes, 'Observed open status requires a closing date');
      }
    }
  }

  for (const s of catalog.schemes) {
    if (s.detailReview) {
      const d = s.detailReview;
      assert(
        /^\d{4}-\d{2}-\d{2}$/.test(d.checkedAt) && Array.isArray(d.gaps),
        'Invalid detail review',
      );
      assert(
        ['partial', 'complete', 'unknown'].includes(d.eligibility) &&
          ['verified', 'historical', 'unknown'].includes(d.award),
        'Invalid detail review status',
      );
      assert((d.eligibility === 'complete') === s.eligibility.complete, 'Eligibility review mismatch');

      for (const mode of ['fresh', 'renewal'] as const) {
        const status = d[mode === 'fresh' ? 'freshDates' : 'renewalDates'];
        assert(['verified', 'historical', 'unknown'].includes(status), 'Invalid date review');
        if (status === 'verified' || status === 'historical') {
          assert(s.applications[mode]?.closes, 'Reviewed dates need a closing date');
        }
      }

      if (!s.eligibility.complete) {
        assert(d.gaps.length > 0, 'Incomplete review needs stated gaps');
      }
    }
  }

  return catalog;
}

const hash = (value: unknown): string =>
  createHash('sha256')
    .update(JSON.stringify(value) ?? 'undefined')
    .digest('hex');

export function changes(oldCatalog: Catalog, nextCatalog: Catalog) {
  return nextCatalog.schemes
    .flatMap((s) => {
      const prev = oldCatalog.schemes.find((p) => p.id === s.id);
      if (!prev) return [{ id: s.id, fields: ['new entry'], requiresReview: true }];
      const changed = (Object.keys(s) as (keyof Scheme)[]).filter(
        (k) => hash(prev[k]) !== hash(s[k]),
      );
      return changed.length
        ? [
            {
              id: s.id,
              fields: changed,
              requiresReview: changed.some((k) =>
                ['applications', 'eligibility', 'applicationUrl', 'sourceUrl', 'detailReview'].includes(
                  k,
                ),
              ),
            },
          ]
        : [];
    })
    .concat(
      oldCatalog.schemes
        .filter((s) => !nextCatalog.schemes.some((n) => n.id === s.id))
        .map((s) => ({ id: s.id, fields: ['removed entry'], requiresReview: true })),
    );
}

async function main(): Promise<void> {
  const [command, candidatePath, ...args] = process.argv.slice(2);
  const current = validate(JSON.parse(await readFile('public/catalog.json', 'utf8')));

  if (command === 'validate') {
    console.log(
      `Validated ${current.schemes.length} entries, unique IDs, HTTPS allowlist, dates and structured rules.`,
    );
    return;
  }

  assert(candidatePath, 'Usage: npm run catalog:review -- candidate.json');
  const candidate = validate(JSON.parse(await readFile(candidatePath, 'utf8')));
  const report = {
    candidateHash: hash(candidate),
    baseHash: hash(current),
    changes: changes(current, candidate),
  };

  if (command === 'review') {
    await writeFile('catalog-review.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  assert(command === 'publish', 'Unknown command');
  const approved = args[0];
  assert(approved, 'Pass the reviewed candidateHash after manual source and link verification');

  const review = JSON.parse(await readFile('catalog-review.json', 'utf8'));
  assert(review.baseHash === hash(current), 'Published catalog changed; review again');
  assert(
    approved === hash(candidate) && review.candidateHash === approved,
    'Candidate changed; review again',
  );

  await mkdir('data', { recursive: true });
  await writeFile('public/catalog.next.json', `${JSON.stringify(candidate, null, 2)}\n`);
  await writeFile('data/catalog.previous.json', await readFile('public/catalog.json'));
  await rename('public/catalog.next.json', 'public/catalog.json');
  console.log('Published reviewed catalog; previous verified catalog preserved in data/catalog.previous.json.');
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('/catalog.ts')) {
  main().catch((err: Error) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
