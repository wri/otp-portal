import Link from 'next/link';
import Tooltip from 'rc-tooltip';
import ReadMore from 'components/ui/read-more';
import { PALETTE_COLOR_1 } from 'constants/charts';
import Icon from 'components/ui/icon';
import ObserverInfoModal from 'components/ui/observer-info-modal';
import modal from 'services/modal';
import { sortBy } from 'utils/general';

export const tableCheckboxes = [
  'date',
  'country',
  'operator',
  'fmu',
  'category',
  'observation',
  'level',
  'report',
  'evidence',
  'litigationStatus',
  'observerOrganizations',
  'missionType',
  'operatorType',
  'subcategory',
  'relevantOperators',
  'location'
];

// Translation keys of the column checkboxes, where they differ from the column id
const COLUMN_LABEL_IDS = {
  level: 'severity',
  observation: 'detail',
  litigationStatus: 'litigation-status',
  observerOrganizations: 'observer-organizations',
  missionType: 'mission-type',
  operatorType: 'operator-type',
  relevantOperators: 'relevant-operators',
};

export const getColumnLabelId = (column) => COLUMN_LABEL_IDS[column] || column;

export function getColumnHeaders(intl) {
  return [
    {
      Header: (
        <span className="sortable">{intl.formatMessage({ id: 'date' })}</span>
      ),
      accessor: 'date',
      width: 75
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'country' })}
        </span>
      ),
      accessor: 'country',
      className: 'description',
      minWidth: 100,
      maxWidth: 200,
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
      maxWidth: 250,
      autoWidth: true,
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
        <span className="sortable">{intl.formatMessage({ id: 'fmu' })}</span>
      ),
      accessor: 'fmu',
      className: 'description',
      minWidth: 120,
      autoWidth: true,
      Cell: (attr) => {
        if (attr.value) {
          return (
            <span>
              {attr.value.name}
            </span>
          )
        }

        return null;
      },
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'relevant-operators' })}
        </span>
      ),
      accessor: 'relevantOperators',
      headerClassName: '-a-left',
      className: 'relevant-operators',
      minWidth: 200,
      maxWidth: 300,
      autoWidth: true,
      Cell: (attr) => (
        <ul className="cell-list">
          {attr.value.map((operator) => (
            <li key={operator}>{operator}</li>
          ))}
        </ul>
      ),
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'category' })}
        </span>
      ),
      accessor: 'category',
      headerClassName: '-a-left',
      className: 'description',
      minWidth: 120
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'mission-type', defaultMessage: 'Mission Type' })}
        </span>
      ),
      accessor: 'missionType',
      headerClassName: '-a-left',
      minWidth: 100,
      autoWidth: true,
      Cell: (attr) => attr.value && intl.formatMessage({ id: `mission_types.${attr.value}` })
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'observer-organizations' })}
        </span>
      ),
      accessor: 'observerOrganizations',
      headerClassName: '-a-left',
      className: 'observer-organizations',
      minWidth: 120,
      maxWidth: 300,
      autoWidth: true,
      Cell: (attr) => (
        sortBy(attr.value, "name").map((observer, index) => {
          return (
            <span key={index}>
              {index === 0 ? '' : ', '}
              {observer.name}

              {observer['public-info'] && (
                <Tooltip
                  placement="top"
                  overlay={
                    <div style={{ maxWidth: 100 }}>
                      {intl.formatMessage({ id: "contact_info" })}
                    </div>
                  }
                  overlayClassName="c-tooltip no-pointer-events"
                >
                  <button
                    className="c-button -icon -primary"
                    style={{ marginLeft: 5 }}
                    onClick={() => {
                      modal.toggleModal(true, {
                        children: ObserverInfoModal,
                        childrenProps: observer,
                      });
                    }}
                  >
                    <Icon name="icon-info" className="-smaller" />
                  </button>
                </Tooltip>
              )}
            </span>
          )
        })
      ),
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'operator-type' })}
        </span>
      ),
      accessor: 'operatorType',
      headerClassName: '-a-left',
      className: 'operator-type',
      minWidth: 100,
      autoWidth: true,
      Cell: (attr) =>
        attr.value ? (
          <span>{intl.formatMessage({ id: `${attr.value}` })}</span>
        ) : (
          'None'
        ),
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'subcategory' })}
        </span>
      ),
      accessor: 'subcategory',
      headerClassName: '-a-left',
      className: 'subcategory description',
      minWidth: 250,
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'evidence' })}
        </span>
      ),
      accessor: 'evidence',
      headerClassName: '-a-left',
      className: 'evidence description',
      autoWidth: true,
      minWidth: 150,
      maxWidth: 300,
      Cell: (attr) => (
        <div className="evidence-item-wrapper">
          {Array.isArray(attr.value) &&
            attr.value.map((v) => (
              <a
                href={v.attachment.url}
                target="_blank"
                className="evidence-item"
                key={v.attachment.url}
                title={v.name}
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
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'litigation-status' })}
        </span>
      ),
      accessor: 'litigationStatus',
      headerClassName: '-a-left',
      className: 'litigation-status',
      minWidth: 150,
      maxWidth: 400,
      autoWidth: true,
    },
    {
      Header: (
        <span className="sortable">{intl.formatMessage({ id: 'detail' })}</span>
      ),
      accessor: 'observation',
      headerClassName: '-a-left',
      className: 'description',
      minWidth: 200,
      Cell: (attr) => (
        <ReadMore
          lines={2}
          more={intl.formatMessage({ id: 'Read more' })}
          less={intl.formatMessage({ id: 'Show less' })}
        >
          {attr.value}
        </ReadMore>
      ),
    },
    {
      Header: (
        <span className="sortable">
          {intl.formatMessage({ id: 'severity' })}
        </span>
      ),
      accessor: 'level',
      headerClassName: 'severity-th',
      className: 'severity',
      width: 150,
      Cell: (attr) => {
        return (
          <span
            className={`severity-item -sev-${attr.value}`}
            style={{ color: PALETTE_COLOR_1[+attr.value].fill }}
          >
            {attr.value}
          </span>
        );
      },
    },
    {
      Header: (
        <span className="sortable">{intl.formatMessage({ id: 'report' })}</span>
      ),
      accessor: 'report',
      headerClassName: '',
      className: 'report',
      width: 75,
      Cell: (attr) => (
        <div className="report-item-wrapper">
          {attr.value ? (
            <a
              href={attr.value}
              target="_blank"
              className="report-item"
              title={attr.original.reportTitle}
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
      Header: '',
      accessor: 'location',
      headerClassName: '',
      className: 'location',
      expander: true,
      width: 50,
      // eslint-disable-next-line react/prop-types
      Expander: ({ isExpanded }) => (
        <div className="location-item-wrapper">
          {isExpanded ? (
            <button className="c-button -small -secondary">
              <Icon name="icon-cross" />
            </button>
          ) : (
            <button className="c-button -small -primary">
              <Icon name="icon-location" />
            </button>
          )}
        </div>
      ),
    },
  ];
}
