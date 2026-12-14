import { describe, it, expect } from 'vitest';
import getBBox from '@turf/bbox';

import { hasBbox } from '../index';

describe('hasBbox', () => {
  it('accepts a bbox of finite numbers, zero included', () => {
    expect(hasBbox({ bbox: [9.1, -5.2, 18.6, 3.7] })).toBe(true);
    expect(hasBbox({ bbox: [0, -1, 12, 0] })).toBe(true);
  });

  it('rejects the bbox of no features', () => {
    expect(hasBbox({ bbox: getBBox({ type: 'FeatureCollection', features: [] }) })).toBe(false);
  });

  it('rejects missing or malformed bounds', () => {
    expect(hasBbox(null)).toBe(false);
    expect(hasBbox({})).toBe(false);
    expect(hasBbox({ bbox: [1, 2, 3] })).toBe(false);
    expect(hasBbox({ bbox: [1, 2, 3, undefined] })).toBe(false);
  });
});
