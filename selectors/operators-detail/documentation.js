import { createSelector } from '@reduxjs/toolkit';
import { sortBy, uniqBy } from 'utils/general';
import { getTodayDate } from 'utils/documentation';

// Get the datasets and filters from state
const operatorDocumentation = (state) => state.operatorsDetail.documentation;
export const getOperatorDocumentationFMU = (state) => state.operatorsDetail.fmu;
export const getOperatorDocumentationDate = (state) =>
  state.operatorsDetail.date || getTodayDate();

// The operator's documents, narrowed to the FMU picked in the filter
const getParsedDocumentation = createSelector(
  [operatorDocumentation, getOperatorDocumentationFMU],
  (documentation, fmu) => {
    if (!documentation.data) return null;
    if (!fmu) return documentation.data;

    return documentation.data.filter((doc) => doc.fmu && doc.fmu.id === fmu.id);
  }
);

const getHistoricFMUs = createSelector(
  [operatorDocumentation],
  (documentation) => {
    if (!documentation.data) return [];

    const FMUS = uniqBy(documentation.data
      .filter(d => d.fmu)
      .map(d => d.fmu), 'id');

    return sortBy(FMUS, 'name');
  }
);

export { getParsedDocumentation, getHistoricFMUs };
