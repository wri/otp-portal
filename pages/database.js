import React, { useState, useEffect, useMemo, useRef } from 'react';
import { isEmpty } from 'utils/general';

// Redux
import { useDispatch, useSelector } from 'react-redux';

import { useRouter } from 'next/router';

// Intl
import { useIntl } from 'react-intl';

// Components
import Layout from 'components/layout/layout';
import StaticHeader from 'components/ui/static-header';
import { FILTERS_REFS, FILTER_RULES } from 'constants/documents-database';
import { narrowFilterOptions } from 'utils/filter-options';
import Filters from 'components/ui/database-filters';
import DatabaseTable from 'components/database/table';
import StaticTabs from 'components/ui/static-tabs';

import useDeepCompareEffect from 'hooks/use-deep-compare-effect';
import usePrevious from 'hooks/use-previous';

// Selectors

// Modules
import {
  getDocumentsDatabase,
  getFilters,
  setFilters,
  getDocumentsDatabaseUrl,
} from 'modules/documents-database';

const DocumentsDatabasePage = (props) => {
  const router = useRouter();
  const intl = useIntl();
  const dispatch = useDispatch();
  const database = useSelector((state) => state.database);
  const { data: filters, options: filterOptions } = database.filters;
  // only the options the other active filters still allow
  const narrowedOptions = useMemo(
    () => narrowFilterOptions(filters, filterOptions, FILTER_RULES),
    [filters, filterOptions]
  );
  const [tab, setTab] = useState(router.query.subtab || 'documentation-list');
  const { page } = database;
  const previousPage = usePrevious(page);

  useEffect(() => {
    if (isEmpty(database.filters.options)) {
      dispatch(getFilters());
    }
  }, []);

  useDeepCompareEffect(() => {
    dispatch(getDocumentsDatabase({ reload: page === previousPage })); // reloading if changing filters, page is the same
  }, [filters, page]);

  useEffect(() => {
    dispatch(getDocumentsDatabaseUrl(router));
  }, [router.asPath]);

  const triggerChangeTab = (tabValue) => {
    setTab(tabValue);
  };

  return (
    <Layout
      title="Producers' documents database"
      description="DocumentsDatabase description..."
    >
      <StaticHeader
        title={intl.formatMessage({
          id: 'producers_documents_database',
        })}
        background="/static/images/static-header/bg-observations.jpg"
      />
      <Filters
        options={narrowedOptions}
        filters={filters}
        setFilters={(filter) => dispatch(setFilters(filter))}
        loading={database.filters.loading}
        filtersRefs={FILTERS_REFS}
      />

      <StaticTabs
        options={[
          {
            label: intl.formatMessage({
              id: 'documentation.tab.documentation-list',
            }),
            value: 'documentation-list',
          },
        ]}
        defaultSelected={tab}
        onChange={triggerChangeTab}
      />

      <DatabaseTable />
    </Layout>
  );
};


DocumentsDatabasePage.getInitialProps = async ({ store, query }) => {
  store.dispatch(getDocumentsDatabaseUrl({ query }));
  return {};
}

export default DocumentsDatabasePage;
