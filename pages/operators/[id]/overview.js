import React from 'react';

// Components
import Layout, { getInitialProps } from 'components/operators-detail/layout';

// Operator Details Tabs
import OperatorsDetailOverview from 'components/operators-detail/overview';

export const OperatorsDetailOverviewPage = () => (
  <Layout>
    <OperatorsDetailOverview />
  </Layout>
);

OperatorsDetailOverviewPage.getInitialProps = getInitialProps;

export default OperatorsDetailOverviewPage;
