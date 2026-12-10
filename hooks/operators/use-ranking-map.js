import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { getClickedLayers, getInteractiveLayersIds, getParams, getPopupPosition } from 'components/map/layers';
import { LAYERS } from 'constants/layers';
import useLegendLayers from 'hooks/use-legend-layers';

// iso codes of the countries in the filter, or of every country without one
export function getActiveCountries(countryOptions, countryFilter) {
  return countryOptions
    .filter((c) => !countryFilter?.length || countryFilter.includes(c.value))
    .map((c) => c.iso)
    .filter((x) => !!x);
}

// The ranking map's active layers with their settings; the FMU layer shows only the active countries
export function buildRankingLayers(layersActive, layersSettings, countryIsoCodes) {
  return layersActive
    .map((id) => LAYERS.find((l) => l.id === id))
    .filter((x) => !!x)
    .map((l) => {
      const { id, paramsConfig, decodeConfig, decodeFunction, timelineConfig } = l;
      const settings = layersSettings[id] || {};

      return {
        id,
        interactiveLayersIds: getInteractiveLayersIds(l),
        ...l.config,
        ...settings,

        ...(!!paramsConfig && {
          params: getParams(paramsConfig, { ...settings.params, country_iso_codes: countryIsoCodes })
        }),

        ...(!!decodeConfig && {
          decodeParams: getParams(decodeConfig, { ...timelineConfig, ...settings.decodeParams, ...settings.timelineParams }),
          decodeFunction
        })
      };
    });
}

// The /operators map: layers, the clicked ones for the popup, and the legend
export default function useRankingMap() {
  const layersActive = useSelector((state) => state.operatorsRanking.layersActive);
  const layersSettings = useSelector((state) => state.operatorsRanking.layersSettings);
  const interactions = useSelector((state) => state.operatorsRanking.interactions);
  const latlng = useSelector((state) => state.operatorsRanking.latlng);
  const countryOptions = useSelector((state) => state.operatorsRanking.filters.options.country);
  const countryFilter = useSelector((state) => state.operatorsRanking.filters.data.country);

  const activeCountries = useMemo(
    () => getActiveCountries(countryOptions, countryFilter),
    [countryOptions, countryFilter]
  );
  const activeLayers = useMemo(
    () => buildRankingLayers(layersActive, layersSettings, activeCountries),
    [layersActive, layersSettings, activeCountries]
  );
  const activeInteractiveLayersIds = useMemo(
    () => activeLayers.flatMap((l) => l.interactiveLayersIds).filter((x) => !!x),
    [activeLayers]
  );
  const activeInteractiveLayers = useMemo(() => getClickedLayers(LAYERS, interactions), [interactions]);
  const popup = useMemo(() => getPopupPosition(latlng), [latlng]);
  const legendLayers = useLegendLayers(layersSettings, layersActive);

  return { activeCountries, activeLayers, activeInteractiveLayersIds, activeInteractiveLayers, popup, legendLayers };
}
