// No imports on purpose: services/user (in _app) uses these, and must not pull in the operator fetches.

const CERTIFICATION_PREFIX = 'certification-';

// An FMU, with its certifications as the values in constants/fmu ('fsc', 'fsc-cw'...)
export function parseFmu(fmu) {
  return {
    id: fmu.id,
    name: fmu.name,
    forestType: fmu['forest-type'],
    geojson: fmu.geojson,
    bounds: fmu.bounds,
    certifications: Object.keys(fmu)
      .filter((key) => key.startsWith(CERTIFICATION_PREFIX) && fmu[key])
      .map((key) => key.slice(CERTIFICATION_PREFIX.length)),
  };
}

// An operator from any of the operator endpoints; fields a request did not ask for stay undefined
export function parseOperator(operator) {
  return {
    id: operator.id,
    name: operator.name,
    slug: operator.slug,
    details: operator.details,
    address: operator.address,
    website: operator.website,
    logo: operator.logo,
    approved: operator.approved,
    score: operator.score,
    country: operator.country,
    observations: operator.observations,
    operatorType: operator['operator-type'],
    obsPerVisit: operator['obs-per-visit'],
    percentageValidDocuments: operator['percentage-valid-documents'],
    percentageValidDocumentsAll: operator['percentage-valid-documents-all'],
    countryDocRank: operator['country-doc-rank'],
    countryOperators: operator['country-operators'],
    fmus: operator.fmus && operator.fmus.map(parseFmu),
  };
}
