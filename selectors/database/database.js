import { createSelector } from '@reduxjs/toolkit';

// Get the datasets and filters from state
const getDatabase = (state) => state.database;

export const getParsedTableDocuments = createSelector(
  getDatabase,
  (documentsDatabase) => {
    if (documentsDatabase.data && documentsDatabase.data.length) {

      return documentsDatabase.data
        .filter((doc) => !doc['required-operator-document']['contract-signature'])
        .map((doc) => ({
          id: doc.id,
          status: doc.status,
          country: doc.operator.country && doc.operator.country.name,
          operator: doc.operator.name,
          operatorSlug: (doc.operator['fa-id']?.length && doc.operator['is-active'])
            ? doc.operator.slug
            : null,
          forestType: doc.fmu && doc.fmu['forest-type'],
          fmu: doc.fmu || '',
          startDate: doc['start-date'],
          expireDate: doc['expire-date'],
          source: doc['source-type'],
          sourceInfo: doc['source-info'],
          document: doc.attachment,
          reason: doc.reason || '',
          annexes: doc['operator-document-annexes'],
          documentName: doc['required-operator-document']?.name || '',
          legalCategory: doc['required-operator-document']?.['required-operator-document-group']?.name || '',
        })
      );
    }

    return [];
  }
);
