import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { isEmpty } from 'utils/general';
import { useRouter } from 'next/router';

// Utils
import { HELPERS_DOC, getTodayDate } from 'utils/documentation';

// Intl
import { useIntl } from 'react-intl';

import { settle } from 'services/fetch-api';
import {
  fetchOperator,
  fetchOperatorBySlug,
  fetchOperatorDocumentation,
  fetchOperatorObservations,
  fetchOperatorPublicationAuthorization,
  fetchOperatorTimeline
} from 'services/operators';

import Link from 'next/link';

// Components
import Layout from 'components/layout/layout';
import StaticHeader from 'components/ui/static-header';
import Tabs from 'components/ui/tabs';
import Spinner from 'components/ui/spinner';
import useUser from 'hooks/use-user';
import { OperatorDetailProvider, useOperatorDetailState } from 'hooks/operators-detail/use-operator';

const TABS_OPERATORS_DETAIL = [{
  label: 'overview',
  value: 'overview'
}, {
  label: 'documentation',
  value: 'documentation'
}, {
  label: 'observations',
  value: 'observations'
}, {
  label: 'operator-detail.tabs.fmus',
  value: 'fmus'
}];

const COUNTRIES_FRENCH_FIX = {
  'CMR': 'au', // Cameroon
  'GAB': 'au', // Gabon
};

const NOTHING = { data: [] };

// Shared getInitialProps for the operator detail pages: the operator and what its tab shows, for
// the layout's state (useOperatorDetailState). Switching tabs hits the browser cache
// (services/operators.js), not the API.
export async function getInitialProps({ query, asPath, user, language }) {
  const { id } = query;
  const tab = asPath.split('/').pop().split('?')[0];
  const options = { locale: language };

  // we are going to redirect to slug if the id is a number
  if (!isNaN(id)) {
    const operator = await fetchOperator(id, options).catch(() => null);

    if (!operator || isEmpty(operator)) {
      return { statusCode: 404 };
    }
    return { redirectTo: asPath.replace(`/${id}`, `/${operator.slug}`) };
  }

  const operator = await fetchOperatorBySlug(id, options).catch(() => null);
  if (!operator || isEmpty(operator)) {
    return { statusCode: 404 };
  }

  const onDocumentation = tab === 'documentation';
  // the same default date as useDocumentationFilters, so the client doesn't refetch on mount
  const date = query.date || getTodayDate();
  const canManage = user.userId && (user.role === 'admin' || (user.operatorIds || []).includes(+operator.id));

  const [documentation, timeline, publicationAuthorization, observations] = await Promise.all([
    onDocumentation ? settle(fetchOperatorDocumentation(operator.id, date, options), []) : NOTHING,
    onDocumentation ? settle(fetchOperatorTimeline(operator.id, options), []) : NOTHING,
    onDocumentation && canManage ? fetchOperatorPublicationAuthorization(operator.id, options).catch(() => null) : null,
    tab === 'observations' || tab === 'overview' ? settle(fetchOperatorObservations(operator.id, options), []) : NOTHING
  ]);

  return {
    operatorsDetail: {
      data: operator,
      documentation: { data: documentation.data, date: onDocumentation ? date : null },
      timeline: { data: timeline.data },
      observations: { data: observations.data },
      publicationAuthorization
    }
  };
}

const OperatorsDetailLayout = ({ children, operatorsDetail: initial }) => {
  const router = useRouter();
  const intl = useIntl();
  const user = useUser();
  const detail = useOperatorDetailState(initial);
  const { data: operator, loading } = detail;

  const getTabOptions = useMemo(() => {
    const observationsCount = operator.observations ? operator.observations.filter(o => !o.hidden).length : 0;

    return TABS_OPERATORS_DETAIL.map((tab) => {
      let number;
      switch (tab.value) {
        case 'documentation': {
          number = `${HELPERS_DOC.getPercentage(operator)}%`;
          break;
        }
        case 'observations': {
          number = observationsCount;
          break;
        }

        default: {
          const tabData = operator[tab.value];
          number = tabData ? tabData.length : null;
        }
      }

      return {
        ...tab,
        path: `/operators/${operator.slug}/${tab.value}`,
        label: intl.formatMessage({ id: tab.label }),
        number,
      };
    });
  }, [operator, intl]);

  const id = operator.id;
  const slug = router.query.id;
  const tab = router.pathname.split("/").pop() || 'overview';
  const logoPath = operator.logo?.thumbnail
    ? operator.logo.thumbnail.url
    : '';
  const logo = logoPath !== '/api/placeholder.png' ? logoPath : '';

  let subtitle = intl.formatMessage(
    { id: 'operator-detail.subtitle' },
    {
      rank: operator.countryDocRank,
      rankCount: operator.countryOperators,
      country: operator.country?.name
    }
  );

  if (intl.locale === 'fr') {
    const newPreposition = COUNTRIES_FRENCH_FIX[operator.country?.iso];
    if (newPreposition) {
      subtitle = subtitle.replace(/\sen\s/, ` ${newPreposition} `);
    }
  }

  return (
    <Layout
      title={operator.name || '-'}
      description="Forest operator's name description..."
    >
      <Spinner isLoading={loading} className="-fixed" />

      <StaticHeader
        title={operator.name || '-'}
        subtitle={subtitle}
        background="/static/images/static-header/bg-operator-detail.jpg"
        Component={
          user.canManageOperator(id) && (
            <Link href={`/operators/edit/${id}`} className="c-button -secondary -small">
              {intl.formatMessage({ id: 'update.profile' })}
            </Link>
          )
        }
        tabs
        logo={logo}
      />

      <Tabs
        href={{
          pathname: router.pathname,
          query: { id: slug },
          as: `/operators/${slug}`,
        }}
        options={getTabOptions}
        selected={tab}
      />

      <OperatorDetailProvider value={detail}>
        {children}
      </OperatorDetailProvider>
    </Layout>
  );
};

OperatorsDetailLayout.propTypes = {
  children: PropTypes.any.isRequired,
  // getInitialProps's
  operatorsDetail: PropTypes.shape({ data: PropTypes.object.isRequired }).isRequired,
};

export default OperatorsDetailLayout;
