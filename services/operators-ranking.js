import { fetchApi } from 'services/fetch-api';
import { parseOperator } from 'services/operator-parsers';
import { groupBy } from 'utils/general';

// Apart from services/operators.js, whose document and observation parsers the ranking page
// doesn't need

// The /operators ranking: active operators in the portal's countries, with `ranking` the place
// of their share of valid documents (equal shares share a place)
export function fetchOperatorsRanking(locale) {
  return fetchApi('operators', {
    locale,
    cache: true,
    params: {
      'page[size]': 3000,
      include: 'fmus,country',
      'filter[fa]': true,
      'filter[country]': process.env.OTP_COUNTRIES_IDS,
      'fields[fmus]': 'name,forest-type,certification-fsc,certification-olb,certification-pefc,certification-pbn,certification-pafc,certification-fsc-cw,certification-tlv,certification-ls',
      'fields[countries]': 'name',
      'fields[operators]': 'name,slug,obs-per-visit,percentage-valid-documents-all,score,country,fmus',
    }
  }).then((data) => {
    const byDocPercentage = groupBy(data.map(parseOperator), (o) => (
      typeof o.percentageValidDocumentsAll === 'number' ? o.percentageValidDocumentsAll : 0
    ));

    return Object.keys(byDocPercentage).sort().reverse()
      .flatMap((key, i) => byDocPercentage[key].map((o) => ({ ...o, ranking: i })));
  });
}
