import React, { useCallback } from 'react';
import { useRouter } from 'next/router';

// Components
import Layout, { getInitialProps } from 'components/operators-detail/layout';

// Operator Details Tabs
import OperatorsDetailFMUs from 'components/operators-detail/fmus';

// The layout loads the FMU geometries for this tab (useOperatorDetailState)
const OperatorsDetailFMUsPage = (props) => {
  const router = useRouter();

  // The URL is the single source of truth for the selected FMU. Shallow, so
  // getInitialProps doesn't re-run; push, so back/forward step through FMUs.
  // No fmuId ("Show all FMUs") drops the param rather than leaving `?fmuId=`
  const onFmuChange = useCallback((fmuId) => {
    const { fmuId: _current, ...query } = router.query;
    router.push(
      { pathname: router.pathname, query: { ...query, ...(fmuId && { fmuId }) } },
      undefined,
      { shallow: true, scroll: false }
    );
  }, [router]);

  return (
    <Layout {...props}>
      <OperatorsDetailFMUs
        fmuId={router.query.fmuId}
        onFmuChange={onFmuChange}
      />
    </Layout>
  );
};

OperatorsDetailFMUsPage.getInitialProps = getInitialProps;


export default OperatorsDetailFMUsPage;
