import { describe, it, expect } from 'vitest';

import { getVisibleObservations } from '../use-operator-observations';

const OBSERVATIONS = [{ id: 1, hidden: false }, { id: 2, hidden: true }];

describe('getVisibleObservations', () => {
  it('drops hidden observations', () => {
    expect(getVisibleObservations(OBSERVATIONS, false).map((o) => o.id)).toEqual([1]);
  });

  it('keeps all of them when hidden ones are included', () => {
    expect(getVisibleObservations(OBSERVATIONS, true)).toBe(OBSERVATIONS);
  });
});
