import React, { useState, useMemo } from 'react';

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

import { fetchDatabaseFilterOptions } from 'services/documents-database';
import useApi from 'hooks/use-api';
import useUrlFilters from 'hooks/use-url-filters';
import { DocumentsDatabaseProvider, useDocumentsDatabaseState } from 'hooks/database/use-documents-database';

const NO_OPTIONS = {};

const DocumentsDatabasePage = (props) => {
  const router = useRouter();
  const intl = useIntl();
  const [filters, setFilters] = useUrlFilters();
  const filterOptions = useApi(`database-filters:${intl.locale}`, () => fetchDatabaseFilterOptions(intl.locale));
  // only the options the other active filters still allow
  const narrowedOptions = useMemo(
    () => narrowFilterOptions(filters, filterOptions.data || NO_OPTIONS, FILTER_RULES),
    [filters, filterOptions.data]
  );
  const database = useDocumentsDatabaseState(filters, intl.locale);
  const [tab, setTab] = useState(router.query.subtab || 'documentation-list');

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
        setFilters={setFilters}
        loading={filterOptions.loading}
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

      <DocumentsDatabaseProvider value={database}>
        <DatabaseTable />
      </DocumentsDatabaseProvider>
    </Layout>
  );
};


export default DocumentsDatabasePage;
