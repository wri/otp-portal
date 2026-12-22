import { useEffect } from 'react';

import useUser from 'hooks/use-user';
import { setUser } from 'utils/sentry';

// The account id only (no email), so Sentry can count the users an issue affects.
const SentryUser = () => {
  const { userId } = useUser();

  useEffect(() => {
    setUser(userId ? { id: String(userId) } : null);
  }, [userId]);

  return null;
};

export default SentryUser;
