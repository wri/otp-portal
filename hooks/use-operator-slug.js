import { useSelector } from 'react-redux';

// The slug for links to an operator's page. Falls back to the id, which proxy.js redirects
// to the slug url, for operators outside the list.
export default function useOperatorSlug(operatorId) {
  return useSelector((state) => (
    // the list is in every page's header: a missing one must not take the page down
    (state.operators.data || []).find((o) => String(o.id) === String(operatorId))?.slug || operatorId
  ));
}
