import { describe, it, expect } from 'vitest';

import { buildClusterLayers, buildFmusLayer, buildObservationsLayer, getInteractiveLayerIds } from '../use-observations-map';
import { parseObservation } from 'services/observations';

describe('observation features', () => {
  const located = parseObservation({
    id: '1',
    lat: '3.5',
    lng: '11.2',
    severity: { level: 2 },
    fmu: { id: '5', name: 'Nkola' },
    observers: [{ name: 'FODER' }, { name: 'CAGDF' }]
  });
  const unlocated = parseObservation({ id: '2' });
  const features = () => buildObservationsLayer([located, unlocated]).source.data.features;

  it('places observations with their own coordinates and leaves the others off the map', () => {
    expect(features().map((f) => f.geometry.coordinates)).toEqual([[11.2, 3.5]]);
  });

  it('flattens the fmu and observers into popup properties', () => {
    expect(features()[0].properties).toMatchObject({
      id: '1',
      level: 2,
      fmu: 'Nkola',
      observerOrganizations: 'FODER, CAGDF'
    });
  });
});

describe('observations interactive layer ids', () => {
  // the layers the hook assembles for an empty map at zoom 5
  const idsFor = (cluster) => getInteractiveLayerIds([
    ...buildClusterLayers(cluster, 5), buildFmusLayer(5), buildObservationsLayer([])
  ]);

  it('derives the ids the map needs for clicking', () => {
    expect(idsFor({}).sort()).toEqual([
      'observations-circle-0',
      'observations-circle-2',
      'observations-symbol-1'
    ]);
  });

  it('includes the spider leaves only while a cluster is open', () => {
    const open = { id: 7, coordinates: [10, 10], features: [{ properties: { level: 1 } }] };

    expect(idsFor(open)).toContain('observations-leaves');
    expect(idsFor({})).not.toContain('observations-leaves');
  });

  it('leaves the fmus layer and the spider legs non-interactive', () => {
    const open = { id: 7, coordinates: [10, 10], features: [{ properties: { level: 1 } }] };
    const ids = idsFor(open);

    expect(ids.some((id) => id.startsWith('fmus'))).toBe(false);
    expect(ids.some((id) => id.startsWith('observations-legs'))).toBe(false);
  });
});
