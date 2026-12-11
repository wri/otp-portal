import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { isEmpty } from 'utils/general';

// Next
import Link from 'next/link';

import { settle } from 'services/fetch-api';
import { fetchUserOperator } from 'services/user';
import { reloadOperators } from 'hooks/use-operators';

// Intl
import { useIntl } from 'react-intl';

// Components
import Layout from 'components/layout/layout';
import StaticHeader from 'components/ui/static-header';
import EditOperator from 'components/operators/edit';
import Spinner from 'components/ui/spinner';

const OperatorsEdit = ({ operatorId, userOperator }) => {
  const intl = useIntl();
  // after a save, until the page shows another operator
  const [reloaded, setReloaded] = useState(null);
  const [loading, setLoading] = useState(false);
  const operator = reloaded && reloaded.id === userOperator.data.id ? reloaded : userOperator.data;

  if (!operatorId) {
    return null;
  }

  // the menus and search show the operator's name too
  const handleOperatorEditSubmit = () => {
    reloadOperators(intl.locale);
    setLoading(true);
    fetchUserOperator(operatorId, intl.locale)
      .then(setReloaded, (error) => console.error(error))
      .finally(() => setLoading(false));
  }

  return (
    <Layout
      title={intl.formatMessage({ id: 'edit.operators' })}
      description={intl.formatMessage({ id: 'edit.operators.description' })}
    >
      <StaticHeader
        title={intl.formatMessage({ id: 'edit.operators' })}
        background="/static/images/static-header/bg-help.jpg"
        Component={
          <Link href={`/operators/${operator.slug}/documentation`} className="c-button -secondary -small">
            {intl.formatMessage({ id: 'documentation' })}
          </Link>
        }
      />

      {loading &&
        <Spinner isLoading className="-light -fixed" />
      }

      {!isEmpty(operator) &&
        <EditOperator
          key={operator.id} // set key to rerender component whenever the data changes
          operator={operator}
          onSubmit={handleOperatorEditSubmit}
        />
      }
    </Layout>
  );
}

OperatorsEdit.getInitialProps = async ({ user, query, language }) => {
  if (!user.operatorIds) {
    return { redirectTo: '/' };
  }

  if (query.id && !user.operatorIds.includes(Number(query.id))) {
    return { statusCode: 404 };
  }
  const operatorId = Number(query.id) || user.operatorIds[0];
  const userOperator = operatorId ? await settle(fetchUserOperator(operatorId, language), {}) : { data: {}, error: false };

  return { operatorId, userOperator };
}

OperatorsEdit.propTypes = {
  operatorId: PropTypes.number.isRequired,
  userOperator: PropTypes.shape({ data: PropTypes.object, error: PropTypes.bool }).isRequired
};

export default OperatorsEdit;
