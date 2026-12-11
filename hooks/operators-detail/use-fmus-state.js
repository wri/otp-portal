import { useEffect, useMemo, useReducer, useRef } from 'react';

import { createGeostore, fetchIntegratedAlertsAnalysis, fetchZonalAnalysis } from 'services/gfw';
import { fetchIntegratedAlertsSettings, withIntegratedAlerts } from 'components/map/integrated-alerts-layer';
import { sumBy } from 'utils/general';

// a layer id, under which each FMU carries the alerts' date range
const ALERTS = 'integrated-alerts';

export const initialFmusState = {
  map: {
    zoom: 5,
    latitude: 0,
    longitude: 20,
    scrollZoom: false
  },
  layersActive: [
    'gain',
    'loss',
    // 'integrated-alerts', //activate when metadata is loaded
    'fmusdetail'
  ],
  layersSettings: {},
  fmuBounds: undefined,
  analysis: {
    data: {},
    loading: {},
    error: {}
  }
};

const setAnalysisFlags = (analysis, type, loading, error) => ({
  ...analysis,
  loading: { ...analysis.loading, [type]: loading },
  error: { ...analysis.error, [type]: error }
});

export function fmusReducer(state, { type, payload }) {
  switch (type) {
    case 'mapLocation':
      return { ...state, map: { ...state.map, ...payload } };
    case 'fmuBounds':
      return { ...state, fmuBounds: payload };
    case 'layerSettings': {
      const { id, settings } = payload;
      return {
        ...state,
        layersSettings: { ...state.layersSettings, [id]: { ...state.layersSettings[id], ...settings } }
      };
    }
    case 'layersActive':
      return { ...state, layersActive: payload };
    case 'integratedAlerts':
      return { ...state, ...withIntegratedAlerts(state, payload, 'fmusdetail') };
    case 'analysisLoading':
      return { ...state, analysis: setAnalysisFlags(state.analysis, payload.type, true, false) };
    case 'analysisError':
      return { ...state, analysis: setAnalysisFlags(state.analysis, payload.type, false, true) };
    case 'analysisSuccess': {
      const { type: analysisType, fmuId, data } = payload;
      const analysis = setAnalysisFlags(state.analysis, analysisType, false, false);
      return {
        ...state,
        analysis: {
          ...analysis,
          data: { ...analysis.data, [fmuId]: { ...analysis.data[fmuId], ...data } }
        }
      };
    }
    default:
      return state;
  }
}

async function fetchTreeCover(geostoreId, fmu) {
  const { startDate, trimEndDate } = fmu.loss;
  const [gainResponse, lossResponse] = await Promise.all([
    fetchZonalAnalysis(geostoreId, startDate, trimEndDate, 'gain'),
    fetchZonalAnalysis(geostoreId, startDate, trimEndDate, 'loss'),
  ]);

  return {
    gain: { gain: (gainResponse.data && gainResponse.data[0] && gainResponse.data[0].area__ha) || 0 },
    loss: { loss: sumBy(lossResponse.data, 'area__ha') || 0 }
  };
}

async function fetchIntegratedAlerts(geostoreId, fmu) {
  const { startDate, trimEndDate } = fmu[ALERTS];
  return { 'integrated-alerts': await fetchIntegratedAlertsAnalysis(geostoreId, startDate, trimEndDate) };
}

/**
 * Tree cover ('loss', which also covers gain) or 'integrated-alerts' analysis for one FMU. The FMU
 * geometry is registered once as an RW geostore; its id is kept with the results and reused.
 */
export async function runFmuAnalysis({ fmu, type }, dispatch, getState) {
  if (!fmu.geojson) return;
  dispatch({ type: 'analysisLoading', payload: { type } });

  try {
    let geostoreId = getState().analysis.data[fmu.id]?.geostore;
    if (!geostoreId) {
      geostoreId = (await createGeostore(fmu.geojson)).id;
    }

    // an invalid end date means the layer metadata isn't loaded yet, so there is nothing to ask for
    if (type === ALERTS && isNaN(Date.parse(fmu[ALERTS].trimEndDate))) return;

    const results = type === 'integrated-alerts'
      ? await fetchIntegratedAlerts(geostoreId, fmu)
      : await fetchTreeCover(geostoreId, fmu);

    dispatch({ type: 'analysisSuccess', payload: { type, fmuId: fmu.id, data: { geostore: geostoreId, ...results } } });
  } catch (error) {
    dispatch({ type: 'analysisError', payload: { type } });
  }
}

// The FMU tab's map, layers and analyses, and the actions the tab's class component takes
export default function useFmusState() {
  const [state, dispatch] = useReducer(fmusReducer, initialFmusState);
  // analyses read the stored geostore ids when they start, not when they were created
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  const actions = useMemo(() => ({
    getIntegratedAlertsMetadata: () => fetchIntegratedAlertsSettings().then(
      (settings) => dispatch({ type: 'integratedAlerts', payload: settings }),
      console.error
    ),
    setOperatorsDetailMapLocation: (payload) => dispatch({ type: 'mapLocation', payload }),
    setOperatorsDetailMapLayersSettings: (payload) => dispatch({ type: 'layerSettings', payload }),
    setOperatorsDetailFmuBounds: (payload) => dispatch({ type: 'fmuBounds', payload }),
    setOperatorsDetailAnalysis: (arg) => runFmuAnalysis(arg, dispatch, () => stateRef.current)
  }), []);

  return { state, actions };
}
