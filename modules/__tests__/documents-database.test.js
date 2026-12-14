import { describe, it, expect } from 'vitest';

import reducer, { setFiltersDocuments, setPage } from '../documents-database';

const onThirdPage = () => {
  let state = reducer(undefined, { type: '@@INIT' });
  state = reducer(state, setFiltersDocuments({ country_ids: [7] }));
  state = reducer(state, setPage(2));
  return { ...state, data: [{ id: 'doc' }], pageCount: 5 };
};

describe('setFiltersDocuments', () => {
  it('starts other filters from the first, empty page', () => {
    const state = reducer(onThirdPage(), setFiltersDocuments({ country_ids: [7], status: ['doc_valid'] }));

    expect(state.page).toBe(0);
    expect(state.data).toEqual([]);
    expect(state.pageCount).toBe(-1);
  });

  it('keeps the page for the same filters, which the url sets again on every navigation', () => {
    const before = onThirdPage();

    expect(reducer(before, setFiltersDocuments({ country_ids: [7] }))).toBe(before);
  });
});
