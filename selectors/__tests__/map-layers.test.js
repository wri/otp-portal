import { describe, it, expect } from 'vitest';

import { getObservationsInteractiveLayersIds, getObservationsLayers } from '../observations/parsed-map-observations';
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
  const features = () => {
    const state = { observations: { data: [located, unlocated], cluster: {}, map: { zoom: 5 } } };
    return getObservationsLayers(state).find((l) => l.id === 'observations').source.data.features;
  };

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
  const state = (cluster) => ({ observations: { data: [], cluster, map: { zoom: 5 } } });

  it('derives the ids the map needs for clicking', () => {
    expect(getObservationsInteractiveLayersIds(state({})).sort()).toEqual([
      'observations-circle-0',
      'observations-circle-2',
      'observations-symbol-1'
    ]);
  });

  it('includes the spider leaves only while a cluster is open', () => {
    const open = state({ id: 7, coordinates: [10, 10], features: [{ properties: { level: 1 } }] });

    expect(getObservationsInteractiveLayersIds(open)).toContain('observations-leaves');
    expect(getObservationsInteractiveLayersIds(state({}))).not.toContain('observations-leaves');
  });

  it('leaves the fmus layer and the spider legs non-interactive', () => {
    const open = state({ id: 7, coordinates: [10, 10], features: [{ properties: { level: 1 } }] });
    const ids = getObservationsInteractiveLayersIds(open);

    expect(ids.some((id) => id.startsWith('fmus'))).toBe(false);
    expect(ids.some((id) => id.startsWith('observations-legs'))).toBe(false);
  });
});
