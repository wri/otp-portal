import React from 'react';

// Components
import Layout, { getInitialProps } from 'components/operators-detail/layout';

// Operator Details Tabs
import OperatorsDetailObservations from 'components/operators-detail/observations';

const OperatorsDetailObservationsPage = (props) => (
  <Layout {...props}>
    <OperatorsDetailObservations />
  </Layout>
);

OperatorsDetailObservationsPage.getInitialProps = getInitialProps;

export default OperatorsDetailObservationsPage;
