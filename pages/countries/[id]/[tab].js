import React from 'react';
import PropTypes from 'prop-types';
import { useRouter } from 'next/router';

// Intl
import { useIntl } from 'react-intl';

import { settle } from 'services/fetch-api';
import { fetchCountryDetail, fetchCountryLinks, fetchCountryVpas } from 'services/country-detail';

// Components
import Layout from 'components/layout/layout';
import StaticHeader from 'components/ui/static-header';
import Tabs from 'components/ui/tabs';
import Spinner from 'components/ui/spinner';

import CountriesDetailOverview from 'components/countries-detail/overview';
import CountriesDetailDocumentation from 'components/countries-detail/documentation';
import { useDownloadSession } from 'hooks/use-download-session';
import useUser from 'hooks/use-user';
import { CountryProvider, useCountryState } from 'hooks/countries-detail/use-country';

const TABS_COUNTRIES_DETAIL = [
  {
    label: 'overview',
    value: 'overview'
  },
  {
    label: 'vpas-documentation',
    value: 'documentation'
  }
];

function CountriesDetail(props) {
  const router = useRouter();
  const intl = useIntl();
  const countryState = useCountryState(props);
  const { data: country, loading } = countryState;
  const id = router.query.id;
  const tab = router.query.tab || 'overview';
  const user = useUser();
  useDownloadSession(user.isLoggedIn);

  const getTabOptions = () => {
    return TABS_COUNTRIES_DETAIL.map((tab) => {
      return {
        ...tab,
        label: intl.formatMessage({ id: tab.label })
      };
    });
  };

  return (
    <Layout
      title={country.name || '-'}
      description="Country description..."
    >
      <Spinner isLoading={loading} className="-fixed" />

      <StaticHeader
        title={country.name || '-'}
        background="/static/images/static-header/bg-operator-detail.jpg"
      />

      <Tabs
        shallow
        href={{
          pathname: router.pathname,
          query: { id },
          as: `/countries/${id}`
        }}
        options={getTabOptions()}
        selected={tab}
      />

      <CountryProvider value={countryState}>
        {tab === 'overview' && <CountriesDetailOverview />}
        {tab === 'documentation' && <CountriesDetailDocumentation />}
      </CountryProvider>
    </Layout>
  );
}

CountriesDetail.getInitialProps = async ({ query, asPath, language }) => {
  const { id, tab } = query;

  if (process.env.FEATURE_COUNTRY_PAGES !== 'true') {
    return { redirectTo: '/', redirectPermanent: false };
  }

  if (!tab) {
    return { redirectTo: `${asPath}/overview` };
  }

  // switching tabs hits the browser cache (services/fetch-api.js), not the API
  const [country, links, vpas] = await Promise.all([
    settle(fetchCountryDetail(id, language), {}),
    settle(fetchCountryLinks(id, language), []),
    settle(fetchCountryVpas(id, language), [])
  ]);

  return { country, links, vpas };
};

// each { data, error }
CountriesDetail.propTypes = {
  country: PropTypes.object.isRequired,
  links: PropTypes.object.isRequired,
  vpas: PropTypes.object.isRequired
};

export default CountriesDetail;
