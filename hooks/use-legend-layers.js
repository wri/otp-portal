import { useMemo } from 'react';
import { useIntl } from 'react-intl';

import { buildLegendLayers } from 'components/map/layers';
import { LAYERS } from 'constants/layers';

// Legend entries for the active map layers, in the current language
export default function useLegendLayers(layersSettings, layersActive) {
  const intl = useIntl();

  return useMemo(
    () => buildLegendLayers(LAYERS, layersSettings, layersActive, intl),
    [layersSettings, layersActive, intl]
  );
}
