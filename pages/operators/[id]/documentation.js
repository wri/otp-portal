import React from 'react';

// Components
import Layout, { getInitialProps } from 'components/operators-detail/layout';

// Operator Details Tabs
import OperatorsDetailDocumentation from 'components/operators-detail/documentation';
import { useDownloadSession } from 'hooks/use-download-session';

import useUser from 'hooks/use-user';

const OperatorsDetailDocumentationPage = (props) => {
  const user = useUser();
  useDownloadSession(user.isLoggedIn);

  return (
    <Layout {...props}>
      <OperatorsDetailDocumentation />
    </Layout>
  );
};

OperatorsDetailDocumentationPage.getInitialProps = getInitialProps;

export default OperatorsDetailDocumentationPage;
