import { fetchOperatorList } from 'services/operator-lists';
import createResource from 'utils/create-resource';

const operators = createResource(fetchOperatorList);

// { data, loading, error }, loaded by the first component that reads them
export default function useOperators() {
  return operators.use();
}

// After the user edited one of their operators, so menus and search show the new name
export const reloadOperators = (locale) => operators.reload(locale);
