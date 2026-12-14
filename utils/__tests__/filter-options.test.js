import { describe, it, expect } from 'vitest';

import { FILTER_RULES as DATABASE_RULES } from 'constants/documents-database';
import { FILTER_RULES as OBSERVATIONS_RULES } from 'constants/observations';

import { narrowFilterOptions } from '../filter-options';

const names = (list) => list.map((o) => o.name);

const DATABASE_OPTIONS = {
  country_ids: [
    { id: 7, operators: [1, 2], fmus: [10, 11], required_operator_document_ids: [100], forest_types: [{ id: 1 }] },
    { id: 47, operators: [3], fmus: [12], required_operator_document_ids: [101], forest_types: [{ id: 2 }] }
  ],
  operator_id: [
    { id: 2, name: 'Bravo', fmus: [11], forest_types: [{ id: 1 }] },
    { id: 1, name: 'Alpha', fmus: [10], forest_types: [] },
    { id: 3, name: 'Charlie', fmus: [12], forest_types: [{ id: 2 }] }
  ],
  fmu_id: [
    { id: 11, name: 'Nkola' },
    { id: 10, name: 'Cayo' },
    { id: 12, name: 'Ngombe' }
  ],
  required_operator_document_id: [
    { id: 101, name: 'Tax clearance' },
    { id: 100, name: 'Business license' }
  ],
  forest_types: [
    { id: 2, name: 'Forest management unit' },
    { id: 1, name: 'Communal forest' }
  ],
  legal_categories: [
    { id: 5, required_operator_document_ids: [101] }
  ]
};

describe('narrowFilterOptions with the documents database rules', () => {
  const narrow = (filters, options = DATABASE_OPTIONS) => narrowFilterOptions(filters, options, DATABASE_RULES);

  it('passes options through without active filters', () => {
    expect(narrow({})).toBe(DATABASE_OPTIONS);
  });

  it('narrows options to the selected countries, sorted by name', () => {
    const options = narrow({ country_ids: ['7'] });

    expect(names(options.operator_id)).toEqual(['Alpha', 'Bravo']);
    expect(names(options.fmu_id)).toEqual(['Cayo', 'Nkola']);
    expect(names(options.required_operator_document_id)).toEqual(['Business license']);
    expect(names(options.forest_types)).toEqual(['Communal forest']);
  });

  it('narrows fmus and forest types to the selected operators', () => {
    const options = narrow({ operator_id: ['2', '3'] });

    expect(names(options.fmu_id)).toEqual(['Ngombe', 'Nkola']);
    expect(names(options.forest_types)).toEqual(['Communal forest', 'Forest management unit']);
    expect(options.operator_id).toBe(DATABASE_OPTIONS.operator_id);
  });

  it('narrows documents to the selected legal categories', () => {
    const options = narrow({ legal_categories: ['5'] });

    expect(names(options.required_operator_document_id)).toEqual(['Tax clearance']);
  });

  it('ignores filters until options are loaded', () => {
    expect(narrow({ country_ids: ['7'] }, {})).toEqual({});
  });
});

const OBSERVATIONS_OPTIONS = {
  country_id: [
    { id: 7, operators: [1, 2], observers: [20], fmus: [10, 11] },
    { id: 47, operators: [3], observers: [21], fmus: [12] }
  ],
  operator: [
    { id: 2, name: 'Bravo', fmus: [11] },
    { id: 1, name: 'Alpha', fmus: [10] },
    { id: 3, name: 'Charlie', fmus: [12] }
  ],
  observer_id: [
    { id: 21, name: 'CIEDD' },
    { id: 20, name: 'FODER' }
  ],
  fmu_id: [
    { id: 11, name: 'Nkola' },
    { id: 10, name: 'Cayo' },
    { id: 12, name: 'Ngombe' }
  ],
  category_id: [{ id: 5, subcategories: [50, 51] }],
  subcategory_id: [
    { id: 51, name: 'Safety' },
    { id: 50, name: 'Illegal logging' },
    { id: 52, name: 'Other' }
  ]
};

describe('narrowFilterOptions with the observations rules', () => {
  const narrow = (filters, options = OBSERVATIONS_OPTIONS) => narrowFilterOptions(filters, options, OBSERVATIONS_RULES);

  it('passes options through without active filters', () => {
    expect(narrow({})).toBe(OBSERVATIONS_OPTIONS);
  });

  it('narrows operators, observers and fmus to the selected countries', () => {
    const options = narrow({ country_id: ['7'] });

    expect(names(options.operator)).toEqual(['Alpha', 'Bravo']);
    expect(names(options.observer_id)).toEqual(['FODER']);
    expect(names(options.fmu_id)).toEqual(['Cayo', 'Nkola']);
  });

  it('narrows fmus to the selected operators', () => {
    const options = narrow({ operator: ['2', '3'] });

    expect(names(options.fmu_id)).toEqual(['Ngombe', 'Nkola']);
  });

  it('narrows subcategories to the selected categories', () => {
    const options = narrow({ category_id: ['5'] });

    expect(names(options.subcategory_id)).toEqual(['Illegal logging', 'Safety']);
  });

  it('applies country and operator filters together', () => {
    const options = narrow({ country_id: ['7'], operator: ['1'] });

    expect(names(options.operator)).toEqual(['Alpha', 'Bravo']);
    expect(names(options.fmu_id)).toEqual(['Cayo']);
  });

  it('ignores filters until options are loaded', () => {
    expect(narrow({ country_id: ['7'] }, {})).toEqual({});
  });
});
