import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { getInteractiveLayersIds, getParams } from 'components/map/layers';
import { LAYERS } from 'constants/layers';
import useLegendLayers from 'hooks/use-legend-layers';
import { sortBy } from 'utils/general';

// Analysis layers; each FMU carries its analysis date range under the layer id
export const ANALYSIS_TYPES = ['loss', 'integrated-alerts'];

const NO_FMUS = [];

// With no (valid) fmuId nothing is selected, unless the operator has a single FMU
export function getSelectedFmuId(fmus, fmuId) {
  const selected = fmus.find((f) => Number(f.id) === Number(fmuId)) || (fmus.length === 1 ? fmus[0] : undefined);
  return selected?.id;
}

// The selected FMU with its map bounds and the date range of each analysis
export function buildFmu(fmus, selectedFmuId, fmuBounds, layersSettings) {
  if (!fmus.length) return {};

  return {
    ...fmus.find((f) => f.id === selectedFmuId),
    bounds: fmuBounds,
    ...Object.fromEntries(ANALYSIS_TYPES.map((type) => {
      const { decodeConfig, timelineConfig } = LAYERS.find((l) => l.id === type);
      const settings = layersSettings[type] || {};
      return [type, getParams(decodeConfig, { ...timelineConfig, ...settings.decodeParams })];
    }))
  };
}

export function buildFmuLayers(layersActive, layersSettings, selectedFmuId, operator) {
  if (!operator.loadedFMUS) return [];

  const operatorId = Number(operator.id);

  return layersActive
    .map((id) => LAYERS.find((l) => l.id === id))
    .filter((x) => !!x)
    .map((l) => {
      const { id, paramsConfig, decodeConfig, decodeFunction, timelineConfig } = l;
      const settings = layersSettings[id] || {};
      // -1 matches no feature; NaN would be interpolated unquoted and break JSON.parse
      const interactionParams = { clickId: selectedFmuId ? Number(selectedFmuId) : -1 };
      // only the operator's fmus. `l.config` is the shared object from constants/layers.js,
      // so replace `source` rather than writing through to it
      const layerConfig = id !== 'fmusdetail'
        ? l.config
        : {
          ...l.config,
          source: {
            ...l.config.source,
            tiles: [`${process.env.OTP_API}/fmus/tiles/{z}/{x}/{y}?operator_id=${operator.id}`]
          }
        };

      return {
        id,
        interactiveLayersIds: getInteractiveLayersIds(l),
        ...layerConfig,
        ...settings,

        ...(!!paramsConfig && {
          params: getParams(paramsConfig, { ...settings.params, ...interactionParams, operator_id: operatorId })
        }),

        ...(!!decodeConfig && {
          decodeParams: getParams(decodeConfig, { ...timelineConfig, ...settings.decodeParams, ...settings.timelineParams, operator_id: operatorId }),
          decodeFunction
        })
      };
    });
}

// Adds the selected FMU's analysis (loading, error, result) to each legend layer
export function withAnalysis(legendLayers, analysis, selectedFmuId) {
  return legendLayers.map((layer) => {
    // gain and loss share the same analysis loading and error state
    const key = layer.id === 'gain' ? 'loss' : layer.id;
    // no FMU selected: no analysis box (the legend renders it for any truthy value),
    // and no stale spinner or result from a previously selected FMU
    if (!selectedFmuId) return layer;

    return {
      ...layer,
      analysis: {
        loading: analysis.loading[key],
        error: analysis.error[key],
        ...(analysis.data[selectedFmuId] && { data: analysis.data[selectedFmuId][layer.id] })
      }
    };
  });
}

// The operator's FMU tab: its FMUs, the one selected by the URL's fmuId, and the map layers and legend
export default function useOperatorFmus(fmuId) {
  const operator = useSelector((state) => state.operatorsDetail.data);
  const layersActive = useSelector((state) => state.operatorsDetailFmus.layersActive);
  const layersSettings = useSelector((state) => state.operatorsDetailFmus.layersSettings);
  const fmuBounds = useSelector((state) => state.operatorsDetailFmus.fmuBounds);
  const analysis = useSelector((state) => state.operatorsDetailFmus.analysis);

  const fmus = useMemo(
    () => (operator.loadedFMUS ? sortBy(operator.fmus, 'name') || NO_FMUS : NO_FMUS),
    [operator.loadedFMUS, operator.fmus]
  );
  const selectedFmuId = getSelectedFmuId(fmus, fmuId);
  const fmu = useMemo(
    () => buildFmu(fmus, selectedFmuId, fmuBounds, layersSettings),
    [fmus, selectedFmuId, fmuBounds, layersSettings]
  );
  const activeLayers = useMemo(
    () => buildFmuLayers(layersActive, layersSettings, selectedFmuId, operator),
    [layersActive, layersSettings, selectedFmuId, operator]
  );
  const activeInteractiveLayersIds = useMemo(
    () => activeLayers.flatMap((l) => l.interactiveLayersIds).filter((x) => !!x),
    [activeLayers]
  );
  const baseLegend = useLegendLayers(layersSettings, layersActive);
  const legendLayers = useMemo(
    () => withAnalysis(baseLegend, analysis, selectedFmuId),
    [baseLegend, analysis, selectedFmuId]
  );

  return { fmus, fmu, activeLayers, activeInteractiveLayersIds, legendLayers };
}
