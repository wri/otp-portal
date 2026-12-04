import { describe, it, expect } from 'vitest';

import { parseFmu, parseOperator } from '../operator-parsers';

const API_FMU = {
  id: '5',
  name: 'Nkola',
  'forest-type': 'fmu',
  'certification-fsc': true,
  'certification-fsc-cw': true,
  'certification-olb': false,
  'certification-pefc': null
};

describe('parseFmu', () => {
  it('lists the certifications the fmu has', () => {
    expect(parseFmu(API_FMU)).toEqual({
      id: '5',
      name: 'Nkola',
      forestType: 'fmu',
      geojson: undefined,
      bounds: undefined,
      certifications: ['fsc', 'fsc-cw']
    });
  });

  it('has no certifications when the request did not ask for them', () => {
    expect(parseFmu({ id: '6', name: 'Cayo' }).certifications).toEqual([]);
  });
});

describe('parseOperator', () => {
  it('camelCases the operator and parses its fmus', () => {
    const operator = parseOperator({
      id: '1',
      name: 'AFRIWOOD',
      slug: 'afriwood',
      'operator-type': 'Logging company',
      'obs-per-visit': 2,
      'percentage-valid-documents-all': 0.75,
      'country-doc-rank': 3,
      'country-operators': 40,
      country: { id: '7', name: 'Congo' },
      fmus: [API_FMU]
    });

    expect(operator).toMatchObject({
      id: '1',
      name: 'AFRIWOOD',
      slug: 'afriwood',
      operatorType: 'Logging company',
      obsPerVisit: 2,
      percentageValidDocumentsAll: 0.75,
      countryDocRank: 3,
      countryOperators: 40,
      country: { id: '7', name: 'Congo' }
    });
    expect(operator.fmus[0].certifications).toEqual(['fsc', 'fsc-cw']);
  });

  it('keeps fmus undefined when they were not included', () => {
    expect(parseOperator({ id: '1' }).fmus).toBeUndefined();
  });
});
