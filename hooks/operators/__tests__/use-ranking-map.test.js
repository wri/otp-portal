import { describe, it, expect } from 'vitest';

import { buildRankingLayers, getActiveCountries } from '../use-ranking-map';

const COUNTRY_OPTIONS = [
  { value: 7, iso: 'COG' },
  { value: 47, iso: 'CMR' }
];

describe('getActiveCountries', () => {
  it('returns every country iso without a country filter', () => {
    expect(getActiveCountries(COUNTRY_OPTIONS, [])).toEqual(['COG', 'CMR']);
  });

  it('returns only the selected countries', () => {
    expect(getActiveCountries(COUNTRY_OPTIONS, [47])).toEqual(['CMR']);
  });
});

describe('buildRankingLayers', () => {
  it('builds the active layers it knows, in order', () => {
    const layers = buildRankingLayers(['fmus', 'unknown', 'protected-areas'], {}, ['CMR']);

    expect(layers.map((l) => l.id)).toEqual(['fmus', 'protected-areas']);
  });

  it('limits the fmu layer to the active countries', () => {
    const [fmus] = buildRankingLayers(['fmus'], {}, ['CMR']);

    expect(fmus.params.country_iso_codes).toEqual(['CMR']);
  });
});
