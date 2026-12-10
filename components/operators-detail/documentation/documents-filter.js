import React, { useState } from 'react';
import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import { useIntl } from 'react-intl';

import Datepicker from 'components/ui/datepicker';

import useOperatorDocumentation from 'hooks/operators-detail/use-operator-documentation';

function DocumentsFilter({
  children,
  showDate,
  showFMU,
  onFmuChange,
  onDateChange
}) {
  const { date, fmu: selectedFmu, fmus } = useOperatorDocumentation();
  const intl = useIntl();
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const minDate = process.env.DOCUMENTS_MINDATE;

  return (
    <div className="c-doc-filters" data-test-id="documents-filter">
      <h3>{intl.formatMessage({ id: 'filter.title' })}</h3>
      <div className="filter-options">
        {fmus.length > 0 && showFMU && (
          <span className="filter-option">
            <label htmlFor="business">{intl.formatMessage({ id: 'fmu' })}</label>
            <div className="filters-dropdown">
              <button
                className="dropdown-placeholder"
                onClick={() => setDropdownOpen(!isDropdownOpen)}
                data-test-id="documents-filter-fmu"
              >
                {selectedFmu ? selectedFmu.name : intl.formatMessage({ id: 'filter.fmu_id.placeholder' })}
              </button>

              {isDropdownOpen && (
                <div className="dropdown-content" data-test-id="documents-filter-fmu-options">
                  {[null, ...fmus].map((_fmu) => (
                    <option
                      key={_fmu ? _fmu.id : 'no-fmu'}
                      onClick={() => {
                        onFmuChange && onFmuChange(_fmu?.id);
                        setDropdownOpen(false);
                      }}
                    >
                      {_fmu ? _fmu.name : intl.formatMessage({ id: 'filter.fmu_id.placeholder' })}
                    </option>
                  ))}
                </div>
              )}
            </div>
          </span>
        )}

        {showDate && (
          <span className="filter-option" data-test-id="documents-filter-date">
            <label htmlFor="business">{intl.formatMessage({ id: 'date' })}</label>

            <Datepicker
              className="filters-date -inline"
              date={dayjs(date)}
              dateFormat="dd MMM yyyy"
              settings={{
                numberOfMonths: 1,
                minDate: dayjs(minDate).add(1, 'days'),
                maxDate: dayjs(),
                hideKeyboardShortcutsPanel: true,
                noBorder: true,
                readOnly: false,
              }}
              onDateChange={(d) => onDateChange && onDateChange(d)}
            />
          </span>
        )}

        {children}
      </div>
    </div>
  );
}

DocumentsFilter.propTypes = {
  children: PropTypes.any,
  showDate: PropTypes.bool,
  showFMU: PropTypes.bool,
  onFmuChange: PropTypes.func,
  onDateChange: PropTypes.func
};

export default DocumentsFilter;
