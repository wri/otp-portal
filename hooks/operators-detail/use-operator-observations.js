import { useMemo } from 'react';
import { useSelector } from 'react-redux';

export function getVisibleObservations(observations, includeHidden) {
  return includeHidden ? observations : observations.filter((o) => !o.hidden);
}

// Hidden observations only show on the observations tab, with display_all
export default function useOperatorObservations({ includeHidden = false } = {}) {
  const observations = useSelector((state) => state.operatorsDetail.observations.data);
  return useMemo(
    () => getVisibleObservations(observations, includeHidden),
    [observations, includeHidden]
  );
}
