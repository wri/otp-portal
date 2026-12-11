import React from 'react';
import { useRouter } from 'next/router';

// Intl
import { useIntl } from 'react-intl';

// Redux
import { getCountry, getCountryLinks, getCountryVPAs } from 'modules/countries-detail';

// Components
import Layout from 'components/layout/layout';
import StaticHeader from 'components/ui/static-header';
import Tabs from 'components/ui/tabs';
import Spinner from 'components/ui/spinner';

import CountriesDetailOverview from 'components/countries-detail/overview';
import CountriesDetailDocumentation from 'components/countries-detail/documentation';
import { useDownloadSession } from 'hooks/use-download-session';
import useUser from 'hooks/use-user';
import useCountry from 'hooks/countries-detail/use-country';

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

function CountriesDetail() {
  const router = useRouter();
  const intl = useIntl();
  const { data: country, loading } = useCountry();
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
        href={{
          pathname: router.pathname,
          query: { id },
          as: `/countries/${id}`
        }}
        options={getTabOptions()}
        selected={tab}
      />

      {tab === 'overview' && <CountriesDetailOverview />}
      {tab === 'documentation' && <CountriesDetailDocumentation />}
    </Layout>
  );
}

CountriesDetail.getInitialProps = async ({ query, asPath, store }) => {
  const { id, tab } = query;

  if (process.env.FEATURE_COUNTRY_PAGES !== 'true') {
    return { redirectTo: '/', redirectPermanent: false };
  }

  if (!tab) {
    return { redirectTo: `${asPath}/overview` };
  }

  const { countriesDetail } = store.getState();
  const requests = [];

  if (countriesDetail.data.id !== id) {
    requests.push(store.dispatch(getCountry(id)));
    requests.push(store.dispatch(getCountryLinks(id)));
    requests.push(store.dispatch(getCountryVPAs(id)));
  }

  await Promise.all(requests);

  return {};
};


export default CountriesDetail;
