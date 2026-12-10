import { describe, it, expect } from 'vitest';

import { buildObservationsLegend } from '../use-observations-legend';

const intl = { formatMessage: ({ id }) => `t:${id}` };

describe('buildObservationsLegend', () => {
  it('translates the fmu and severity legends', () => {
    const [fmus, severity] = buildObservationsLegend(intl);

    expect(fmus).toMatchObject({ id: 'fmus', name: 't:fmus' });
    expect(severity).toMatchObject({ id: 'severity', name: 't:severity' });
    expect(severity.layers[0].legendConfig.items.map((i) => i.name)).toContain('t:high');
  });
});
