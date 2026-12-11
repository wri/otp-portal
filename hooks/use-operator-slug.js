import useOperators from 'hooks/use-operators';

// The slug for links to an operator's page. Falls back to the id, which proxy.js redirects
// to the slug url, for operators outside the list.
export default function useOperatorSlug(operatorId) {
  const { data } = useOperators();
  return data.find((o) => String(o.id) === String(operatorId))?.slug || operatorId;
}
