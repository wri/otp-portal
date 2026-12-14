import { groupBy } from 'utils/general';

// Observations from the API, shaped for the tables, charts and map

// Groupings and counts for the observation charts, over parsed observations
const HELPERS_OBS = {
  // Groups
  getGroupedByYear(data) {
    return groupBy(data, (d) => d.date);
  },

  getGroupedByCategory(data, year) {
    if (year) {
      const groupedByYear = this.getGroupedByYear(data);
      return groupBy(groupedByYear[year], 'category');
    }
    return groupBy(data, 'category');
  },

  getGroupedBySeverity(data, raw, lookupKey) {
    const key = lookupKey || 'level';
    const grouped = groupBy(data, key);
    if (raw) {
      return grouped;
    }
    return [
      {
        hight: grouped[3] ? grouped[3].length : 0,
        medium: grouped[2] ? grouped[2].length : 0,
        low: grouped[1] ? grouped[1].length : 0,
        unknown: grouped[0] ? grouped[0].length : 0,
      },
    ];
  },

  getGroupedByIllegality(data) {
    // TODO: change countries too
    return groupBy(data, 'subcategory');
  },

  // Values
  getMaxValue(data) {
    const arr = Object.keys(data || this.props.data).map((k) => {
      const groupedBySeverity = groupBy(data[k], 'level');
      return Object.keys(groupedBySeverity).map(
        (s) => groupedBySeverity[s].length
      );
    }).flat();

    return Math.max(...arr);
  },

  getMaxLength(data) {
    const arr = Object.keys(data).map((k) => data[k].length);
    return Math.max(...arr);
  },

  // Monitors
  // A "visit" is a day with observations, regardless of how many observations
  // happened that day. This mirrors the backend's obs_per_visit calculation,
  // which groups by date(observation_reports.publication_date).
  getMonitorVisits(data) {
    const dates = groupBy(data, (o) => new Date(o.rawdate).toISOString().slice(0, 10));
    return Object.keys(dates).length;
  },

  getAvgObservationByMonitors(data) {
    const dates = groupBy(data, (o) => new Date(o.rawdate).toISOString().slice(0, 10));

    const avg =
      Object.keys(dates).reduce((sum, k) => sum + dates[k].length, 0) /
      (Object.keys(dates).length || 1);
    return avg.toFixed(2);
  },
};

function getLocation(obs = {}) {
  if (obs.lat && obs.lng) {
    return {
      lat: Number(obs.lat),
      lng: Number(obs.lng),
    };
  }

  if (obs.country && obs.country['country-centroid']) {
    const centroid = obs.country['country-centroid'];

    return {
      lat: centroid.coordinates[0],
      lng: centroid.coordinates[1],
    };
  }

  return {};
}

// An observer organization, with the contacts the observer info modal shows
function parseObserver(observer) {
  return {
    id: observer.id,
    name: observer.name,
    observerType: observer['observer-type'],
    publicInfo: observer['public-info'],
    address: observer.address,
    informationName: observer['information-name'],
    informationEmail: observer['information-email'],
    informationPhone: observer['information-phone'],
    dataName: observer['data-name'],
    dataEmail: observer['data-email'],
    dataPhone: observer['data-phone'],
  };
}

function parseObservations(data) {
  return data.map(parseObservation);
}

function parseObservation(obs) {
  const publicationDate = obs['observation-report'] && obs['observation-report']['publication-date'];
  const evidence =
    obs['evidence-type'] !== 'Evidence presented in the report'
      ? obs['observation-documents']
      : obs['evidence-on-report'];

  return {
    category: obs?.subcategory?.category?.name || '',
    country: obs.country?.name || '',
    // the API's string, not a Date: parsed observations are kept in state and serialized into the page
    rawdate: publicationDate,
    // UTC: the year is now server-rendered, so it must not depend on the viewer's timezone
    date: new Date(publicationDate).getUTCFullYear(),
    details: obs.details,
    evidence,
    fmu: obs.fmu,
    id: obs.id,
    level: obs.severity && obs.severity.level,
    operator: !!obs.operator && obs.operator.name,
    operatorSlug: (obs.operator && obs.operator['fa-id']?.length && obs.operator['is-active'])
      ? obs.operator.slug
      : null,
    observation: obs.details,
    location: getLocation(obs),
    locationAccuracy: obs['location-accuracy'],
    operatorType: obs.operator && obs.operator['operator-type'],
    report: obs['observation-report']
      ? obs['observation-report'].attachment.url
      : null,
    reportTitle: obs['observation-report'] ? obs['observation-report'].title : null,
    subcategory: obs?.subcategory?.name || '',
    status: obs['validation-status-id'],
    litigationStatus: obs['litigation-status'],
    missionType: obs['observation-report'] ? obs['observation-report']['mission-type'] : null,
    observerTypes: (obs.observers || []).map(
      (observer) => observer['observer-type']
    ),
    observerOrganizations: (obs.observers || []).map(parseObserver),
    relevantOperators: (obs['relevant-operators'] || []).map((o) => o.name),
    hidden: obs.hidden
  };
}

export { HELPERS_OBS, parseObservations, parseObservation };
