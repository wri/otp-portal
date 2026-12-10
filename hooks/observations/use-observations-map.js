import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { PALETTE_COLOR_1 } from 'constants/charts';
import { LAYERS } from 'constants/layers';
import { isEmpty, omitBy } from 'utils/general';
import { spiderifyCluster, getStyleLayerId } from 'components/map/layer-manager/utils';

// The spider leaves declare their own style layer id, so the page can test a clicked feature
// against it
export const OBSERVATIONS_LEAVES_LAYER_ID = 'observations-leaves';

// Layers whose style layers respond to clicks; the FMU layer and the spider legs do not
const INTERACTIVE_LAYERS = ['observations', OBSERVATIONS_LEAVES_LAYER_ID];

const FMUS_LAYER = LAYERS.find(l => l.id === 'fmus');

// [lng, lat] of an observation with its own coordinates; the others stay off the map
const getLocation = ({ location }) => (
  location.lat && location.lng ? [location.lng, location.lat] : null
);

// The spider legs and leaves of an expanded cluster; the leaves are placed in world
// coordinates, so they depend on zoom
export function buildClusterLayers(cluster, zoom) {
  if (isEmpty(cluster)) return [];

  const spider = spiderifyCluster({ ...cluster, zoom });

  return Object.keys(spider).map((key) => {
    return {
      id: `observations-${key}`,
      type: 'geojson',
      source: {
        type: 'geojson',
        data: spider[key]
      },
      render: {
        ...(key === 'leaves' && {
          layers: [
            {
              metadata: {
                position: 'top'
              },
              id: OBSERVATIONS_LEAVES_LAYER_ID,
              type: 'circle',
              paint: {
                'circle-radius': 6,
                'circle-stroke-width': 1,
                'circle-stroke-color': '#333',
                'circle-color': [
                  'match',
                  ['get', 'level'],
                  0,
                  PALETTE_COLOR_1[0].fill,
                  1,
                  PALETTE_COLOR_1[1].fill,
                  2,
                  PALETTE_COLOR_1[2].fill,
                  3,
                  PALETTE_COLOR_1[3].fill,
                  /* other */
                  '#ccc'
                ]
              }
            }
          ]
        }),
        ...(key === 'legs' && {
          layers: [
            {
              metadata: {
                // position: 'top'
              },
              type: 'line',
              paint: {
                'line-width': 1,
                'line-color': 'rgba(128, 128, 128, 0.5)'
              }
            }
          ]
        })
      }
    };
  });
}

// The FMU layer fades in as you zoom
export function buildFmusLayer(zoom) {
  return {
    ...FMUS_LAYER,
    ...FMUS_LAYER.config,
    opacity: zoom / 8 > 1 ? 1 : zoom / 4 / 8,
    params: {
      country_iso_codes: process.env.OTP_COUNTRIES.split(',')
    }
  };
}

// Walks every observation. A steady identity also lets react-map-gl's deepEqual bail out
// instead of comparing the whole FeatureCollection on each render.
export function buildObservationsLayer(observations) {
  return {
    id: 'observations',
    type: 'geojson',
    source: {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: (observations || []).filter(o => getLocation(o)).map(obs => ({
          type: 'Feature',
          properties: omitBy({
            ...obs,
            observerOrganizations: obs.observerOrganizations.map(o => o.name).join(', '),
            fmu: !!obs.fmu && obs.fmu.name
          }, val => val === null || val === undefined || val === "" || (Array.isArray(val) && val.length === 0)),
          geometry: {
            type: 'Point',
            coordinates: getLocation(obs)
          }
        }))
      },
      maxzoom: 24,
      cluster: true,
      clusterMaxZoom: 23,
      clusterRadius: 45
    },
    render: {
      layers: [
        {
          metadata: {
            cluster: true,
            position: 'top'
          },
          type: 'circle',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': '#FFF',
            'circle-stroke-width': 2,
            'circle-stroke-color': [
              'case',
              [
                'boolean',
                ['feature-state', 'hover'],
                false
              ],
              '#000',
              '#5ca2d1'
            ],
            'circle-radius': 12
          }
        },
        {
          metadata: {
            cluster: true,
            position: 'top'
          },
          type: 'symbol',
          filter: ['has', 'point_count'],
          layout: {
            'text-allow-overlap': true,
            'text-ignore-placement': true,
            'text-field': '{point_count_abbreviated}',
            'text-size': 12
          }
        },
        {
          metadata: {
            position: 'top'
          },
          type: 'circle',
          filter: ['!has', 'point_count'],
          paint: {
            'circle-radius': 8,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#333',
            'circle-color': [
              'match',
              ['get', 'level'],
              0,
              PALETTE_COLOR_1[0].fill,
              1,
              PALETTE_COLOR_1[1].fill,
              2,
              PALETTE_COLOR_1[2].fill,
              3,
              PALETTE_COLOR_1[3].fill,
              /* other */
              '#ccc'
            ]
          }
        }
      ]
    }
  };
}

// Style layer ids for the map's interactiveLayerIds, derived from the layer specs: the ids are
// generated, so spelling them out would break clicking silently when a render layer changes
export function getInteractiveLayerIds(layers) {
  return layers
    .filter(l => INTERACTIVE_LAYERS.includes(l.id))
    .flatMap(l => (l.render.layers || []).map((rl, i) => getStyleLayerId(l.id, rl, i)));
}

// The /observations map layers and the ids of the clickable ones
export default function useObservationsMap() {
  const observations = useSelector((state) => state.observations.data);
  const cluster = useSelector((state) => state.observations.cluster);
  const zoom = useSelector((state) => state.observations.map.zoom);

  // separate memos: panning and zooming rebuild the cluster and FMU layers, not every observation
  const clusterLayers = useMemo(() => buildClusterLayers(cluster, zoom), [cluster, zoom]);
  const fmusLayer = useMemo(() => buildFmusLayer(zoom), [zoom]);
  const observationsLayer = useMemo(() => buildObservationsLayer(observations), [observations]);
  const layers = useMemo(
    () => (observations ? [...clusterLayers, fmusLayer, observationsLayer] : []),
    [observations, clusterLayers, fmusLayer, observationsLayer]
  );
  const interactiveLayerIds = useMemo(() => getInteractiveLayerIds(layers), [layers]);

  return { layers, interactiveLayerIds };
}
