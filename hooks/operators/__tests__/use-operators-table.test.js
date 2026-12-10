import { describe, it, expect } from 'vitest';

import { buildOperatorsTable } from '../use-operators-table';

// parsed operators, as the ranking thunk stores them
const OPERATORS = [
  {
    id: '1',
    name: 'AFRIWOOD INDUSTRIES',
    slug: 'afriwood-industries',
    country: { id: '7', name: 'Congo' },
    fmus: [{ name: 'Nkola', certifications: ['fsc'] }],
    score: 0.5,
    ranking: 1,
    observations: [],
    obsPerVisit: 2,
    percentageValidDocumentsAll: 0.75
  },
  {
    id: '2',
    name: 'Lorem Ipsum',
    slug: 'lorem-ipsum',
    country: { id: '47', name: 'Cameroon' },
    fmus: [{ name: 'Ngombe', certifications: ['olb'] }, { name: 'Cayo', certifications: [] }],
    ranking: 2,
    observations: [],
    obsPerVisit: 0
  }
];

const table = (filters = {}) => buildOperatorsTable(
  OPERATORS,
  { country: [], certification: [], operator: '', fmu: '', ...filters }
);
const tableNames = (filters) => table(filters).map((o) => o.name);

describe('buildOperatorsTable', () => {
  it('maps operators to table rows', () => {
    const [row, other] = table();

    expect(row).toMatchObject({
      id: '1',
      name: 'AFRIWOOD INDUSTRIES',
      slug: 'afriwood-industries',
      ranking: 1,
      score: 0.5,
      obsPerVisit: 2,
      documentation: '75',
      fmusLenght: 1,
      country: 'Congo'
    });
    expect(other).toMatchObject({ score: 0, documentation: 0, fmusLenght: 2 });
  });

  it('filters by country', () => {
    expect(tableNames({ country: [47] })).toEqual(['Lorem Ipsum']);
  });

  it('filters by fmu certification', () => {
    expect(tableNames({ certification: ['fsc'] })).toEqual(['AFRIWOOD INDUSTRIES']);
    expect(tableNames({ certification: ['fsc', 'olb'] })).toEqual(['AFRIWOOD INDUSTRIES', 'Lorem Ipsum']);
  });

  it('searches by operator and fmu name', () => {
    expect(tableNames({ operator: 'lorem' })).toEqual(['Lorem Ipsum']);
    expect(tableNames({ fmu: 'nkola' })).toEqual(['AFRIWOOD INDUSTRIES']);
  });
});
