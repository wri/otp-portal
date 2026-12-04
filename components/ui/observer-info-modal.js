import React from 'react';
import PropTypes from 'prop-types';

// Intl
import { useIntl } from 'react-intl';

const ObserverInfoModal = ({
  name,
  informationEmail,
  informationName,
  informationPhone,
  dataEmail,
  dataName,
  dataPhone
}) => {
  const intl = useIntl();
  return (
    <div className="c-observer-info-modal">
      <h3>{name}</h3>
      <div className="observer-info-modal--content">
        <div>
          <h4>{intl.formatMessage({ id: "information" })}</h4>
          <dl>
            <div className="observer-info-modal--list-item">
              <dt>{intl.formatMessage({ id: "name" })}</dt>
              <dd>{informationName || '-'}</dd>
            </div>
            <div className="observer-info-modal--list-item">
              <dt>{intl.formatMessage({ id: "email" })}:</dt>
              <dd>{informationEmail || '-'}</dd>
            </div>
            <div className="observer-info-modal--list-item">
              <dt>{intl.formatMessage({ id: "phone" })}</dt>
              <dd>{informationPhone || '-'}</dd>
            </div>
          </dl>
        </div>

        <div>
          <h4>{intl.formatMessage({ id: "data" })}</h4>
          <dl>
            <div className="observer-info-modal--list-item">
              <dt>{intl.formatMessage({ id: "name" })}</dt>
              <dd>{dataName || '-'}</dd>
            </div>
            <div className="observer-info-modal--list-item">
              <dt>{intl.formatMessage({ id: "email" })}:</dt>
              <dd>{dataEmail || '-'}</dd>
            </div>
            <div className="observer-info-modal--list-item">
              <dt>{intl.formatMessage({ id: "phone" })}</dt>
              <dd>{dataPhone || '-'}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

ObserverInfoModal.propTypes = {
  name: PropTypes.string,
  informationEmail: PropTypes.string,
  informationName: PropTypes.string,
  informationPhone: PropTypes.string,
  dataEmail: PropTypes.string,
  dataName: PropTypes.string,
  dataPhone: PropTypes.string
};


export default ObserverInfoModal;
