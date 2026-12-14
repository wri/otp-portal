/* eslint-disable max-len */
import React from 'react';
import dynamic from 'next/dynamic';

// Intl
import { useIntl } from 'react-intl';

// Components
import Gallery1 from 'components/operators-detail/overview/gallery-1';

import useOperator from 'hooks/operators-detail/use-operator';
import useOperatorObservations from 'hooks/operators-detail/use-operator-observations';

const TotalObservationsByOperatorByCategory = dynamic(() => import('components/operators-detail/observations/by-category'), { ssr: false });

function OperatorsDetailOverview() {
  const { address, website, details } = useOperator().data;
  const operatorObservations = useOperatorObservations();
  const showOverview = address || website || details;
  const intl = useIntl();

  return (
    <div
      className="c-section"
    >
      <div className="l-container">
        <Gallery1 />

        {showOverview && (
          <article className="c-article">
            <header>
              <h2 className="c-title">
                {intl.formatMessage({ id: 'overview' })}
              </h2>
            </header>
            <div className="content">
              <div className="row l-row -equal-heigth">
                <div className="columns small-12">
                  {Boolean(details) && (
                    <p className="description -plain-text">
                      {details}
                    </p>
                  )}

                  {(Boolean(address) || Boolean(website)) &&
                    <ul className="details-list">
                      {address &&
                        <li key="address" className="">
                          <span>
                            <strong>{intl.formatMessage({ id: 'signup.operators.form.field.address' })}:</strong>
                            <address>{address}</address>
                          </span>
                        </li>
                      }
                      {website &&
                        <li key="website" className="">
                          <strong>{intl.formatMessage({ id: 'signup.operators.form.field.website' })}:</strong>
                          <a href={website} target="_blank" rel="noopener noreferrer">{website}</a>
                        </li>
                      }
                    </ul>
                  }
                </div>
              </div>
            </div>
          </article>
        )}

        {/* CHARTS */}
        {operatorObservations.length > 0 && (
          <article className="c-article">
            <header>
              <h2 className="c-title">
                {intl.formatMessage({ id: 'observations_by_category' })}
              </h2>
            </header>

            <div className="content">
              <TotalObservationsByOperatorByCategory data={operatorObservations} />
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

export default OperatorsDetailOverview;
