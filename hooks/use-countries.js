import { fetchCountryList } from 'services/countries';
import createResource from 'utils/create-resource';

const countries = createResource(fetchCountryList);

// { data, loading, error }, loaded by the first component that reads them
export default function useCountries() {
  return countries.use();
}
