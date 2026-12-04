import { fetchCountries } from 'services/countries';
import { fetchFreeFmus } from 'services/operators';
import { sortBy } from 'utils/general';

const HELPERS_REGISTER = {
  getCountries(lang) {
    return fetchCountries(lang).then((data) => data.map(c => ({ label: c.name, value: c.id })));
  },

  mapToSelectOptions(collection = []) {
    return sortBy(collection.map(record => ({
      label: record.name,
      value: record.id
    })), 'label');
  },

  getOperatorTypes() {
    return [
      { label: 'Logging company', value: 'Logging company' },
      { label: 'Artisanal', value: 'Artisanal' },
      { label: 'Community forest', value: 'Community forest' },
      { label: 'Estate', value: 'Estate' },
      { label: 'Industrial agriculture', value: 'Industrial agriculture' },
      { label: 'Mining company', value: 'Mining company' },
      { label: 'Sawmill', value: 'Sawmill' },
      { label: 'Other', value: 'Other' },
      { label: 'Unknown', value: 'Unknown' }
    ];
  },

  getOperatorFmus(countryId, lang) {
    return fetchFreeFmus(countryId, lang)
      .then((data) => sortBy(data.map(f => ({ label: f.name, value: f.id })), 'label'));
  },

  getBody(form, id) {
    const {
      address,
      country,
      details,
      fmus,
      logo,
      name,
      operatorType,
      website
    } = form;

    return {
      data: {
        type: 'operators',
        ...(!!id && { id }),
        attributes: {
          name,
          details,
          'operator-type': operatorType,
          website,
          logo,
          address
        },
        relationships: {
          country: {
            data: {
              type: 'countries',
              id: country
            }
          },
          ...((fmus && fmus.length > 0) && {
            fmus: {
              data: fmus.map(f => ({ type: 'fmus', id: f }))
            }
          })
        }
      }
    };
  },

  getBodyFmu(certification, id) {
    return {
      data: {
        ...(!!id && { id }),
        type: 'fmus',
        attributes: {
          'certification-fsc': certification.includes('fsc'),
          'certification-fsc-cw': certification.includes('fsc-cw'),
          'certification-ls': certification.includes('ls'),
          'certification-pafc': certification.includes('pafc'),
          'certification-pefc': certification.includes('pefc'),
          'certification-pbn': certification.includes('pbn'),
          'certification-olb': certification.includes('olb'),
          'certification-tlv': certification.includes('tlv')
        }
      }
    };
  }
};

export { HELPERS_REGISTER };
