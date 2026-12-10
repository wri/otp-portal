import { describe, it, expect } from 'vitest';

import { filterByFmu, getHistoricFmus } from '../use-operator-documentation';

const NKOLA = { id: '2', name: 'Nkola' };
const ABONG = { id: '1', name: 'Abong' };
const DOCS = [
  { id: 'a', fmu: NKOLA },
  { id: 'b' },
  { id: 'c', fmu: ABONG },
  { id: 'd', fmu: NKOLA },
];

describe('getHistoricFmus', () => {
  it('lists each fmu the documents belong to once, by name', () => {
    expect(getHistoricFmus(DOCS)).toEqual([ABONG, NKOLA]);
  });

  it('is empty without fmu documents', () => {
    expect(getHistoricFmus([{ id: 'b' }])).toEqual([]);
  });
});

describe('filterByFmu', () => {
  it('keeps every document without an fmu selected', () => {
    expect(filterByFmu(DOCS, null)).toBe(DOCS);
  });

  it('keeps only the selected fmu documents', () => {
    expect(filterByFmu(DOCS, NKOLA).map((d) => d.id)).toEqual(['a', 'd']);
  });
});
