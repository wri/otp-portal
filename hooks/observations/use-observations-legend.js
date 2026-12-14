import { useMemo } from 'react';
import { useIntl } from 'react-intl';

import { LEGEND_SEVERITY } from 'constants/charts';
import { LAYERS } from 'constants/layers';
import { sortBy } from 'utils/general';

// The /observations map legend: FMU types and observation severities
export function buildObservationsLegend(intl) {
  const FMUS_LAYER = (LAYERS.find(l => l.id === 'fmus'));
  const { legendConfig } = FMUS_LAYER;

  return [
    {
      id: 'fmus',
      dataset: 'fmus',
      name: intl.formatMessage({ id: 'fmus' }),
      layers: [
        {
          opacity: 1,
          active: true,
          name: intl.formatMessage({ id: 'fmus' }),
          legendConfig: {
            ...legendConfig,
            ...(legendConfig.items && {
              items: sortBy(legendConfig.items.map(i => ({
                ...i,
                ...(i.name && { name: intl.formatMessage({ id: i.name || '-' }) }),
                ...(i.items && {
                  items: i.items.map(ii => ({
                    ...ii,
                    ...(ii.name && { name: intl.formatMessage({ id: ii.name || '-' }) })
                  }))
                })
              })), 'name')
            })
          }
        }
      ]
    },
    {
      id: 'severity',
      dataset: 'severity',
      name: intl.formatMessage({ id: 'severity' }),
      layers: [
        {
          opacity: 1,
          active: true,
          name: intl.formatMessage({ id: 'severity' }),
          legendConfig: {
            type: 'basic',
            items: LEGEND_SEVERITY.list.map(l => ({
              name: intl.formatMessage({ id: l.label }),
              color: l.fill
            }))
          }
        }
      ]
    }
  ];
}

export default function useObservationsLegend() {
  const intl = useIntl();

  return useMemo(() => buildObservationsLegend(intl), [intl]);
}
