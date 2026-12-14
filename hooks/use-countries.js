import { useSelector } from 'react-redux';

// { data, loading, error }; _app loads them on every page, signup on the server
export default function useCountries() {
  return useSelector((state) => state.countries);
}
