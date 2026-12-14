import React from 'react';
import { useRouter } from 'next/router';

// Intl
import { useIntl } from 'react-intl';

// Utils
import { HELPERS_OBS } from 'services/observations';
import { HELPERS_DOC } from 'utils/documentation';

// Components
import Card from 'components/ui/card';

import useOperator from 'hooks/operators-detail/use-operator';
import useOperatorObservations from 'hooks/operators-detail/use-operator-observations';

function Gallery() {
  const { data: operator } = useOperator();
  const operatorObservations = useOperatorObservations();
  const observations = operatorObservations.length || 0;
  const visits = HELPERS_OBS.getMonitorVisits(operatorObservations) || 0;
  const fmus = operator.fmus?.length || 0;
  const router = useRouter();
  const intl = useIntl();

  let fmuDescription;
  // French language does not work well with standard plural CLDR rules ¯\_(ツ)_/¯
  if (fmus > 0) {
    fmuDescription = [
      intl.formatMessage({
        id: 'operator-detail.overview.cardfmu.description',
        defaultMessage: '{fmus, plural, one {{fmus} is managed by {company_name}.} other {{fmus} are managed by {company_name}.}}'
      }, { fmus, company_name: operator.name || '' }),
      intl.formatMessage({
        id: 'operator-detail.overview.cardfmu.description_2',
        defaultMessage: '{fmus, plural, one {The map of this FMU is available in the FMUs section} other {The map of these FMUs is available in the FMUs section.}}',
      }, {fmus})
    ].join(' ')
  } else {
    fmuDescription = intl.formatMessage({
      id: 'operator-detail.overview.cardfmu.none',
      defaultMessage: 'There are no FMUs managed by {company_name}.'
    }, { company_name: operator.name || '' });
  }
  let obsDescription;
  if (observations > 0) {
    obsDescription = [
      intl.formatMessage({
        id: 'operator-detail.overview.cardobs.description',
        defaultMessage: '{observations, plural, one {There was {observations} observation} other {There were {observations} observations}}'
      }, {observations}),
      intl.formatMessage({
        id: 'operator-detail.overview.cardobs.description_2',
        defaultMessage: 'from {visits, plural, one {{visits} independent monitor visit} other {{visits} independent monitor visits}}.'
      }, {visits})
    ].join(' ');
  } else {
    obsDescription = intl.formatMessage({
      id: 'operator-detail.overview.cardobs.none',
      defaultMessage: 'There are no observations.'
    });
  }

  return (
    <div className="c-gallery">
      <div className="row l-row">
        <div className="columns small-12 medium-4">
          <Card
            theme="-primary"
            letter={`${HELPERS_DOC.getPercentage(operator)}%`}
            title={intl.formatMessage({
              id: 'operator-detail.overview.card1.title',
            })}
            description={intl.formatMessage(
              { id: 'operator-detail.overview.card1.description' },
              {
                percentage: HELPERS_DOC.getPercentage(operator),
              }
            )}
            link={{
              label: intl.formatMessage({
                id: 'operator-detail.overview.card1.link.label',
              }),
              href: `/operators/${router.query.id}/documentation`
            }}
          />
        </div>

        <div className="columns small-12 medium-4">
          <Card
            theme="-primary"
            letter={
              HELPERS_OBS.getAvgObservationByMonitors(operatorObservations)
            }
            title={intl.formatMessage({
              id: 'operator-detail.overview.card2.title',
            })}
            description={obsDescription}
            link={{
              label: intl.formatMessage({
                id: 'operator-detail.overview.card2.link.label',
              }),
              href: `/operators/${router.query.id}/observations`,
            }}
          />
        </div>

        <div className="columns small-12 medium-4">
          <Card
            theme="-primary"
            letter={operator.fmus ? operator.fmus.length : '-'}
            title={intl.formatMessage(
              {
                id: 'operator-detail.overview.cardfmu.title',
                defaultMessage: '{fmus, plural, one {Forest management unit} other {Forest management units}}'
              },
              { fmus }
            )}
            description={fmuDescription}
            link={{
              label: intl.formatMessage({
                id: 'operator-detail.overview.card3.link.label',
              }),
              "aria-label": "Check operator FMUs",
              href: `/operators/${router.query.id}/fmus`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default Gallery;
