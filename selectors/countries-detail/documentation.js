import { createSelector } from '@reduxjs/toolkit';
import { parseGovDocument } from 'services/documents';

const getRequiredGovDocuments = (state) => state.countriesDetail.data['required-gov-documents'];

const getParsedDocumentation = createSelector(
  getRequiredGovDocuments,
  (requiredDocs) => (requiredDocs || []).map(parseGovDocument)
);

export { getParsedDocumentation };
