import { useSelector } from 'react-redux';

// The slug for links to an operator's page. Falls back to the id, which proxy.js redirects
// to the slug url, for operators outside the list.
export default function useOperatorSlug(operatorId) {
  return useSelector((state) => (
    state.operators.data.find((o) => String(o.id) === String(operatorId))?.slug || operatorId
  ));
}
