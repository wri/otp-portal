import { useSelector } from 'react-redux';

// { data, loading, error }; _app loads them on every page
export default function useOperators() {
  return useSelector((state) => state.operators);
}
