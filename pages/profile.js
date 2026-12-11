import React from 'react';
import PropTypes from 'prop-types';
import { isEmpty } from 'utils/general';

import { settle } from 'services/fetch-api';
import { fetchUserProfile } from 'services/user';

// Intl
import { useIntl } from 'react-intl';

// Components
import Layout from 'components/layout/layout';
import StaticHeader from 'components/ui/static-header';
import UserEditForm from 'components/users/edit';

const Profile = ({ userProfile }) => {
  const intl = useIntl();

  return (
    <Layout
      title={intl.formatMessage({ id: 'User profile' })}
      description={intl.formatMessage({ id: 'User profile' })}
    >
      <StaticHeader
        title={intl.formatMessage({ id: 'User profile' })}
        background="/static/images/static-header/bg-help.jpg"
      />

      {!isEmpty(userProfile.data) && (
        <UserEditForm userProfile={userProfile.data} />
      )}

    </Layout>
  );
}

Profile.getInitialProps = async ({ user }) => {
  if (!user.userId) {
    return { redirectTo: '/', redirectPermanent: false };
  }

  return { userProfile: await settle(fetchUserProfile(user.userId), {}) };
}

Profile.propTypes = {
  userProfile: PropTypes.shape({ data: PropTypes.object, error: PropTypes.bool }).isRequired
};

export default Profile;
