import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { setActiveColumns as setActiveColumnsAction, setPage as setPageAction } from 'modules/documents-database';

// The documents table: the current page of documents, the visible columns, and their setters.
// The database page loads the documents when the filters or the page change.
export default function useDocumentsDatabase() {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.database.data);
  const loading = useSelector((state) => state.database.loading);
  const columns = useSelector((state) => state.database.columns);
  const page = useSelector((state) => state.database.page);
  const pageCount = useSelector((state) => state.database.pageCount);

  const setPage = useCallback((value) => dispatch(setPageAction(value)), [dispatch]);
  const setActiveColumns = useCallback((value) => dispatch(setActiveColumnsAction(value)), [dispatch]);

  return { data, loading, columns, page, pageCount, setPage, setActiveColumns };
}
