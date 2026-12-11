import React, { useState } from 'react';

// Intl
import { useIntl } from 'react-intl';

// Utils
import { HELPERS_DOC } from 'utils/documentation';

import useUser from 'hooks/use-user';
import useOperator from 'hooks/operators-detail/use-operator';
import useOperatorDocumentation from 'hooks/operators-detail/use-operator-documentation';
import useDocumentationFilters from 'hooks/operators-detail/use-documentation-filters';

// Components
import DocumentsPublicationAuthorization from '~/components/operators-detail/documentation/documents-publication-authorization';
import DocumentsProvidedChart from '~/components/operators-detail/documentation/documents-provided-chart';
import DocumentsByOperator from 'components/operators-detail/documentation/documents-by-operator';
import DocumentsTimeline from 'components/operators-detail/documentation/documents-timeline';
import DocumentStatusBar from 'components/operators-detail/documentation/documents-bars';
import DocumentsFilter from 'components/operators-detail/documentation/documents-filter';
import DocumentsHeaderFilter from 'components/operators-detail/documentation/documents-header-filter';

function OperatorsDetailDocumentation() {
  const intl = useIntl();
  const user = useUser();
  const { data: operator } = useOperator();
  const { documents, timeline } = useOperatorDocumentation();
  const { setDate, setFmuId } = useDocumentationFilters();
  const contractSigned = operator?.approved;
  const canShowTimeline = contractSigned || user.canManageOperator(operator.id);
  const docsGroupedByCategory = HELPERS_DOC.getGroupedByCategory(documents);
  // Maximum amount of documents in a category, other bars will be proportional to it
  const maxDocs = Object.values(docsGroupedByCategory)
    .map((categoryDocs) => categoryDocs.length)
    .sort((a, b) => a - b)
    .reverse()[0];

  const filteredData = documents.filter((d) => d.status !== 'doc_not_required');
  const groupedByStatusChart = HELPERS_DOC.getGroupedByStatusChart(filteredData);
  const validDocs = groupedByStatusChart.find((status) => status.id === 'doc_valid');
  const [searchText, setSearchText] = useState('');

  return (
    <div>
      <div className="c-section">
        <div className="l-container">
          <DocumentsFilter showDate showFMU onDateChange={setDate} onFmuChange={setFmuId} />
          <DocumentsHeaderFilter searchText={searchText} onSearchTextChange={setSearchText} onDateChange={setDate} onFmuChange={setFmuId} />

          <DocumentsPublicationAuthorization id={operator.id} />

          <article className="c-article">
            <header>
              {/* X % valid documents available */}
              <h2 className="c-title">
                {intl.formatMessage(
                  {
                    id: 'operator-detail.documents.title',
                  },
                  {
                    percentage: validDocs
                      ? validDocs.value
                      : 0,
                  }
                )}
              </h2>
            </header>

            <div className="content c-documentation-pie-chart">
              {/* Pie chart */}
              <DocumentsProvidedChart
                data={groupedByStatusChart}
                operatorId={Number(operator.id)}
              />
              <div className="pie-categories">
                {Object.entries(docsGroupedByCategory).map(
                  ([category, docs]) => (
                    <DocumentStatusBar
                      key={category}
                      category={category}
                      docs={docs}
                      maxDocs={maxDocs}
                    />
                  )
                )}
              </div>
            </div>
          </article>

          {/* Timeline chart */}
          {canShowTimeline && timeline && timeline.length > 1 && (
            <DocumentsTimeline timelineData={timeline} />
          )}
        </div>
      </div>

      <div className="c-section">
        <div className="l-container">
          {/* Document sections with cards */}
          <DocumentsByOperator
            groupedByCategory={docsGroupedByCategory}
            searchText={searchText}
            id={operator.id}
          />
        </div>
      </div>
    </div >
  );
}

export default OperatorsDetailDocumentation;
