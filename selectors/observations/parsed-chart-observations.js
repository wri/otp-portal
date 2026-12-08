import { createSelector } from '@reduxjs/toolkit';

const observations = (state) => state.observations.data;

// The parsed observations, in the shape the charts take
const getParsedChartObservations = createSelector(
  observations,
  (_observations) => _observations.map((obs) => ({
    id: obs.id,
    details: obs.details,
    level: obs.level,
    category: obs.category,
    illegality: obs.subcategory,
    date: obs.rawdate,
  }))
);

export { getParsedChartObservations };
