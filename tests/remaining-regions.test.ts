import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inState } from '../src/catalog-utils';
import { match, type Scheme } from '../src/eligibility';
import { STATES_AND_UTS } from '../src/fields';

const catalog = JSON.parse(readFileSync('public/catalog.json', 'utf8'));

test('every state-filter option has a distinct official regional inventory', () => {
  const states = [...STATES_AND_UTS];
  assert.equal(states.length, 36);
  assert.deepEqual(
    catalog.coverage.statePortals.map((p: { state: string }) => p.state).sort(),
    states.sort(),
  );
  for (const state of states) {
    const entries = catalog.schemes.filter((s: Scheme) => inState(s, state, false));
    assert.ok(
      entries.some((s: Scheme) => s.providerType === 'state' && s.states?.length === 1),
      state,
    );
  }
});

test('new regional entries stay uncertain until full rules are reviewed', () => {
  const added: Scheme[] = catalog.schemes.filter((s: Scheme) => s.portalId?.startsWith('region-'));
  assert.equal(added.length, 82);
  for (const s of added) {
    assert.ok(s.detailReview);
    assert.equal(s.detailReview.eligibility === 'complete', s.eligibility.complete);
    assert.notEqual(match(s, {}, 'fresh').state, 'match');
    assert.ok(s.sourceUrl.startsWith('https://'));
  }
});

test('long UT names and UT-only filtering work without national results', () => {
  const state = 'Dadra and Nagar Haveli and Daman and Diu';
  const entries = catalog.schemes.filter((s: Scheme) => inState(s, state, false));
  assert.equal(entries.length, 7);
  assert.ok(entries.every((s: Scheme) => s.states?.includes(state)));
  assert.ok(!entries.some((s: Scheme) => s.states?.includes('Gujarat')));
});
