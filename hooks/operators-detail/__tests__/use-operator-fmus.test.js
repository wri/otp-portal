import { describe, it, expect } from 'vitest';

import { LAYERS } from 'constants/layers';
import { getStyleSource } from 'components/map/layer-manager/utils';

import { buildFmu, buildFmuLayers, getSelectedFmuId, withAnalysis } from '../use-operator-fmus';

const FMUS = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }];

describe('getSelectedFmuId', () => {
  it('selects the fmu from the url', () => {
    expect(getSelectedFmuId(FMUS, '2')).toBe(2);
  });

  it('selects nothing for an unknown id, unless the operator has a single fmu', () => {
    expect(getSelectedFmuId(FMUS, '9')).toBeUndefined();
    expect(getSelectedFmuId([FMUS[0]], undefined)).toBe(1);
  });
});

describe('buildFmu', () => {
  it('adds the bounds and a date range for each analysis', () => {
    const fmu = buildFmu(FMUS, 2, [[0, 0], [1, 1]], {});

    expect(fmu).toMatchObject({ id: 2, name: 'B', bounds: [[0, 0], [1, 1]] });
    expect(Object.keys(fmu)).toEqual(expect.arrayContaining(['loss', 'integrated-alerts']));
  });

  it('is empty without fmus', () => {
    expect(buildFmu([], undefined, null, {})).toEqual({});
  });
});

describe('fmus detail layers', () => {
  const operator = (id) => ({ id, loadedFMUS: true, fmus: FMUS });
  const tilesFor = (operatorId) =>
    getStyleSource(buildFmuLayers(['fmusdetail'], {}, 1, operator(operatorId)).find((l) => l.id === 'fmusdetail')).tiles;

  it('produces a different tiles array per operator, so react-map-gl calls setTiles', () => {
    expect(tilesFor(11)[0]).toContain('operator_id=11');
    expect(tilesFor(11)).not.toEqual(tilesFor(22));
  });

  it('does not write the operator id back into the shared LAYERS constant', () => {
    const pristine = [...LAYERS.find((l) => l.id === 'fmusdetail').config.source.tiles];

    buildFmuLayers(['fmusdetail'], {}, 1, operator(33));

    expect(LAYERS.find((l) => l.id === 'fmusdetail').config.source.tiles).toEqual(pristine);
  });

  it('has no layers until the fmus are loaded', () => {
    expect(buildFmuLayers(['fmusdetail'], {}, 1, { id: 11 })).toEqual([]);
  });
});

describe('withAnalysis', () => {
  const analysis = { loading: { loss: true }, error: {}, data: { 2: { loss: { area: 5 } } } };
  const legend = [{ id: 'loss' }, { id: 'gain' }];

  it('adds the selected fmu analysis, gain sharing the loss state', () => {
    const [loss, gain] = withAnalysis(legend, analysis, 2);

    expect(loss.analysis).toEqual({ loading: true, error: undefined, data: { area: 5 } });
    expect(gain.analysis.loading).toBe(true);
  });

  it('leaves the legend alone with no fmu selected', () => {
    expect(withAnalysis(legend, analysis, undefined)).toEqual(legend);
  });
});
