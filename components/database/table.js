import React from 'react';
import Link from 'next/link';

// Components
import CheckboxGroup from 'components/form/CheckboxGroup';
import Table from 'components/ui/table';
import Spinner from 'components/ui/spinner';
import Icon from 'components/ui/icon';

// Redux and HOC
import { useDispatch, useSelector } from 'react-redux';
// Intl
import { useIntl } from 'react-intl';

import { getParsedTableDocuments } from 'selectors/database/database';
import { setActiveColumns, setPage } from 'modules/documents-database';

// Translation keys of the column checkboxes, where they differ from the column id
const COLUMN_LABEL_IDS = {
  forestType: 'forest-type',
  documentName: 'document-name',
  legalCategory: 'legal-category',
  startDate: 'start-date',
  expireDate: 'expire-date',
};

function DatabaseTable() {
  const intl = useIntl();
  const dispatch = useDispatch();
  const database = useSelector((state) => state.database);
  const parsedTableDocuments = useSelector(getParsedTableDocuments);
  const inputs = [
    'country',
    'operator',
    'forestType',
    'fmu',
    'documentName',
    'document',
    'status',
    'legalCategory',
    'startDate',
    'expireDate',
    'source',
    'reason',
    'annexes',
  ];

  const columnHeaders = [
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'country' })}
        </span>
      ),
      accessor: 'country',
      className: 'description',
      minWidth: 100,
      maxWidth: 220,
      autoWidth: true,
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'operator' })}
        </span>
      ),
      accessor: 'operator',
      className: 'description',
      minWidth: 120,
      Cell: (attr) => {
        const slug = attr.original.operatorSlug;

        if (slug) {
          return <Link href={`/operators/${slug}/overview`}>{attr.value}</Link>;
        }

        return attr.value;
      },
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'forest-type' })}
        </span>
      ),
      accessor: 'forestType',
      className: 'description',
      minWidth: 150,
      Cell: (attr) => (attr.value && intl.formatMessage({
        id: attr.value,
      })),
    },
    {
      Header: (
        <span className="sortable">{intl.formatMessage({ id: 'fmu' })}</span>
      ),
      accessor: 'fmu',
      className: 'description',
      minWidth: 100,
      Cell: (attr) => (
        <span>
          {attr.value ? attr.value.name : ''}
        </span>
      ),
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'document-name' })}
        </span>
      ),
      accessor: 'documentName',
      className: 'description',
      minWidth: 200,
    },

    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'document' })}
        </span>
      ),
      accessor: 'document',
      headerClassName: '',
      className: 'report',
      minWidth: 120,
      Cell: (attr) => (
        <div className="report-item-wrapper">
          {(attr.value && attr.value.url) ? (
            <a
              href={attr.value.url}
              target="_blank"
              className="report-item"
              aria-label="Download document"
            >
              <Icon className="" name="icon-file-empty" />
            </a>
          ) : (
            <span className="report-item-text">-</span>
          )}
        </div>
      ),
    },

    {
      Header: (
        <span className="sortable">{intl.formatMessage({ id: 'status' })}</span>
      ),
      accessor: 'status',
      minWidth: 150,
      className: 'status',
      Cell: (attr) => (
        <span>
          {attr.value && intl.formatMessage({
            id: attr.value,
          })}
        </span>
      ),
    },

    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'category' })}
        </span>
      ),
      accessor: 'legalCategory',
      headerClassName: '-a-left',
      className: 'description',
      minWidth: 120,
    },

    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'doc.start_date' })}
        </span>
      ),
      accessor: 'startDate',
      minWidth: 150,
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'doc.expiry_date' })}
        </span>
      ),
      accessor: 'expireDate',
      minWidth: 150,
    },
    {
      Header: (
        <span className="sortable">{intl.formatMessage({ id: 'source' })}</span>
      ),
      accessor: 'source',
      minWidth: 200,
      Cell: (attr) => (
        <span className="-source">
          {attr.value && attr.value !== 'other_source'
            ? intl.formatMessage({ id: attr.value })
            : attr.original.sourceInfo}
        </span>
      ),
    },
    {
      Header: (
        <span className="sortable">{intl.formatMessage({ id: 'reason' })}</span>
      ),
      accessor: 'reason',
      className: 'description',
      minWidth: 200,
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'annexes' })}
        </span>
      ),
      accessor: 'annexes',
      headerClassName: '-a-left',
      className: 'evidence description',
      minWidth: 200,
      Cell: (attr) => (
        <div className="evidence-item-wrapper">
          {Array.isArray(attr.value) &&
            attr.value.map((v) => (
              <a
                href={v.attachment ? v.attachment.url : ''}
                key={v.id}
                target="_blank"
                className="evidence-item"
                aria-label="Download evidence document"
              >
                <Icon className="" name="icon-file-empty" />
              </a>
            ))}

          {!Array.isArray(attr.value) && (
            <span className="evidence-item-text">{attr.value}</span>
          )}
        </div>
      ),
    },
  ];

  const tableOptions = inputs.map((column) => ({
    label: intl.formatMessage({ id: COLUMN_LABEL_IDS[column] || column }),
    value: column,
  }));

  return (
    <section className="c-section -relative c-db-table" data-test-id="database-table">
      <div className="l-container">
        <h2 className="c-title">
          {intl.formatMessage({
            id: 'select-table-content',
          })}
        </h2>
        <Spinner isLoading={database.loading} />
        <CheckboxGroup
          className="-inline"
          name="observations-columns"
          onChange={(value) => dispatch(setActiveColumns(value))}
          properties={{
            default: database.columns,
            name: 'observations-columns',
          }}
          options={tableOptions}
        />

        <Table
          className="database-table -fit-to-page"
          data={parsedTableDocuments}
          options={{
            columns: columnHeaders.filter((header) =>
              database.columns.includes(header.accessor)
            ),
            pagination: true,
            manual: true,
            sortable: false,
            multiSort: false,
            page: database.page,
            pageSize: 30,
            pages: database.pageCount,
            loading: database.loading,
            onFetchData: ((state) => {
              dispatch(setPage(state.page));
            }),
            previousText: '<',
            nextText: '>',
            noDataText: intl.formatMessage({
              id: 'operator-documents.no-data',
              defaultMessage: 'There are no documents that match you selected criteria'
            }),
            showPageSizeOptions: false
          }}
        />
      </div>
    </section>
  );
}

export default DatabaseTable;
