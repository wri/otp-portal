import React, { useEffect } from 'react';

// Redux
import { useDispatch } from 'react-redux';
import { getOperatorDocumentation } from 'modules/operators-detail';

// Components
import Layout, { getInitialProps } from 'components/operators-detail/layout';

// Operator Details Tabs
import OperatorsDetailDocumentation from 'components/operators-detail/documentation';
import { useDownloadSession } from 'hooks/use-download-session';

import useUser from 'hooks/use-user';
import useOperator from 'hooks/operators-detail/use-operator';
import useOperatorDocumentation from 'hooks/operators-detail/use-operator-documentation';

const OperatorsDetailDocumentationPage = () => {
  const dispatch = useDispatch();
  const { data: operator } = useOperator();
  const { date, loadedDate } = useOperatorDocumentation();
  const user = useUser();
  useDownloadSession(user.isLoggedIn);

  // The date filter changes the URL shallowly, so getInitialProps doesn't load the new date
  useEffect(() => {
    if (operator.id && date !== loadedDate) {
      dispatch(getOperatorDocumentation({ operatorId: operator.id, date }));
    }
  }, [date, loadedDate, operator.id, dispatch]);

  return (
    <Layout>
      <OperatorsDetailDocumentation />
    </Layout>
  );
};

OperatorsDetailDocumentationPage.getInitialProps = getInitialProps;

export default OperatorsDetailDocumentationPage;
