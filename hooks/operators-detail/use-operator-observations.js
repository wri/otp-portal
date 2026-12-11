import { useMemo } from 'react';

import { useOperatorDetail } from 'hooks/operators-detail/use-operator';

export function getVisibleObservations(observations, includeHidden) {
  return includeHidden ? observations : observations.filter((o) => !o.hidden);
}

// Hidden observations only show on the observations tab, with display_all
export default function useOperatorObservations({ includeHidden = false } = {}) {
  const observations = useOperatorDetail().observations.data;
  return useMemo(
    () => getVisibleObservations(observations, includeHidden),
    [observations, includeHidden]
  );
}
