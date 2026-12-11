import { createContext, useContext } from 'react';

// The signed-in user ({} for a visitor) and the request's user agent; _app provides them
export const UserContext = createContext({ user: {}, userAgent: {}, setUser: () => {} });

// Page getInitialProps runs in the browser on client navigation, outside React. _app mirrors the
// user and user agent here so those can read them too.
let client = { user: {}, userAgent: {} };
export const getClientSession = () => client;
export const setClientSession = (session) => { client = session; };

export default function useUser() {
  const { user, userAgent } = useContext(UserContext);
  const isLoggedIn = !!user.userId;
  const isAdmin = isLoggedIn && user.role === 'admin';
  const isOperator = isLoggedIn && user.role === 'operator';
  const isHolding = isLoggedIn && user.role === 'holding';
  const isGovernment = isLoggedIn && user.role === 'government';

  return {
    ...user,
    userAgent,
    isAdmin,
    isOperator,
    isHolding,
    isGovernment,
    isLoggedIn,
    canManageOperator: (operatorId) => isAdmin || ((isOperator || isHolding) && (user.operatorIds || []).includes(Number(operatorId))),
    canManageCountry: (countryId) => isAdmin || (isGovernment && Number(user.country) === Number(countryId))
  };
}
