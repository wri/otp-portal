import React, { useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';

// Redux
import { useDispatch } from 'react-redux';
import useOperator from 'hooks/operators-detail/use-operator';

// Components
import Layout, { getInitialProps } from 'components/operators-detail/layout';

// Operator Details Tabs
import OperatorsDetailFMUs from 'components/operators-detail/fmus';

import { getOperatorBySlug } from 'modules/operators-detail';

const OperatorsDetailFMUsPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { data: operator } = useOperator();
  // Client routing between two operators' fmus pages keeps this page mounted, and
  // getInitialProps loads the new operator without fmus - so re-run on change.
  // Use the store's slug: it updates before router.query, which would still name
  // the previous operator and make this refetch (and restore) the old one.
  const { slug, loadedFMUS } = operator;
  useEffect(() => {
    if (slug && !loadedFMUS) {
      dispatch(getOperatorBySlug({ slug, loadFmus: true }));
    }
  }, [slug, loadedFMUS]);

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
    <Layout>
      <OperatorsDetailFMUs
        fmuId={router.query.fmuId}
        onFmuChange={onFmuChange}
      />
    </Layout>
  );
};

OperatorsDetailFMUsPage.getInitialProps = getInitialProps;


export default OperatorsDetailFMUsPage;
