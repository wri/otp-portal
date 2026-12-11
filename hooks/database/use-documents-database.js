import { createContext, useContext, useMemo, useState } from 'react';

import { fetchDatabaseDocuments } from 'services/documents-database';
import useApi from 'hooks/use-api';

const PAGE_SIZE = 30;
const DEFAULT_COLUMNS = ['country', 'document', 'forestType', 'documentName', 'status', 'operator', 'fmu'];
const NO_DOCUMENTS = [];

const DocumentsDatabaseContext = createContext(null);
export const DocumentsDatabaseProvider = DocumentsDatabaseContext.Provider;

// The database page's table: one page of documents for the URL's filters, and the visible
// columns. Other filters start again from the first page.
export function useDocumentsDatabaseState(filters, locale) {
  const filtersKey = JSON.stringify(filters);
  const [paging, setPaging] = useState({ filtersKey, page: 0 });
  const page = paging.filtersKey === filtersKey ? paging.page : 0;
  const [columns, setActiveColumns] = useState(DEFAULT_COLUMNS);

  const documents = useApi(
    `database:${locale}:${filtersKey}:${page}`,
    () => fetchDatabaseDocuments(filters, page, PAGE_SIZE, locale)
  );

  const { data, loading } = documents;
  return useMemo(() => ({
    data: data?.data || NO_DOCUMENTS,
    // react-table needs -1 until it knows
    pageCount: data?.pageCount ?? -1,
    loading,
    page,
    columns,
    // the table reports its page on every fetch; the same one changes nothing
    setPage: (value) => setPaging((prev) => (
      prev.filtersKey === filtersKey && prev.page === value ? prev : { filtersKey, page: value }
    )),
    setActiveColumns
  }), [data, loading, page, columns, filtersKey]);
}

// The documents table: the current page of documents, the visible columns, and their setters
export default function useDocumentsDatabase() {
  return useContext(DocumentsDatabaseContext);
}
