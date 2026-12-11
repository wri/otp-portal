import { fetchSearchFmus } from 'services/operator-lists';
import createResource from 'utils/create-resource';

const searchFmus = createResource(fetchSearchFmus);

// { data, loading, error }. Only the search modal needs them, so they load on its first open.
export default function useSearchFmus(load = false) {
  return searchFmus.use(load);
}
