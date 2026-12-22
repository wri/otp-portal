const FMU_LEGEND = [
  {
    name: 'Cameroon',
    iso: 'CMR',
    color: '#007A5E',
    items: [
      { name: 'vdc', color: '#8BC2B5' },
      { name: 'ufa', color: '#007A5E' },
      { name: 'cf', color: '#00382B' }
    ]
  },
  {
    name: 'Central African Republic',
    iso: 'CAF',
    color: '#e9D400'
  },
  {
    name: 'Congo',
    iso: 'COG',
    color: '#7B287D'
  },
  {
    name: 'Democratic Republic of the Congo',
    iso: 'COD',
    color: '#5ca2d1',
    items: [
      { name: 'cdc', color: '#9dc7e3' },
      { name: 'ccf', color: '#5ca2d1' }
    ]
  },
  {
    name: 'Gabon',
    iso: 'GAB',
    color: '#e95800',
    items: [
      { name: 'cpaet', color: '#e95800' },
      { name: 'cfad', color: '#e9A600' }
    ]
  },
  {
    name: 'Honduras',
    iso: 'HND',
    color: '#c2185b'
  }
];

const ISO3_TO_ISO2 = {
  CMR: 'CM',
  CAF: 'CF',
  COG: 'CG',
  GAB: 'GA',
  COD: 'CD',
  HND: 'HN'
};

const OTP_COUNTRIES_ISO3 = process.env.OTP_COUNTRIES.split(',');

export function getOtpCountriesLayerFilter(countriesIso3) {
  const countriesIso2 = countriesIso3.map(iso3 => ISO3_TO_ISO2[iso3]);

  return [
    'all',
    ['==', ['get', 'admin_level'], 2], // weird that not 0, but ok
    // ['==', ['get', 'maritime'], 0],
    ['==', ['get', 'disputed'], 0],
    ['any',
      ...countriesIso2.map(iso2 => [">=", ["index-of", iso2, ["get", "iso_3166_1"]], 0])
    ]
  ]
}

export const BASEMAP_LAYERS = [
  {
    id: 'otp_countries',
    type: 'line',
    source: 'composite',
    'source-layer': 'admin',
    paint: {
      'line-color': '#333333',
      'line-width': 2,
      'line-opacity': 0.8
    },
    filter: getOtpCountriesLayerFilter(OTP_COUNTRIES_ISO3)
  }
];

// Pinning the version skips the uncached `latest` redirect GFW does on every tile
export function getIntegratedAlertsSource(version) {
  const { source } = LAYERS.find(l => l.id === 'integrated-alerts').config;
  return { ...source, tiles: source.tiles.map(url => url.replace('/latest/', `/${version}/`)) };
}

export const LAYERS = [
  {
    id: 'integrated-alerts',
    name: 'Integrated deforestation alerts',
    config: {
      type: 'raster',
      source: {
        tiles: [
          'https://tiles.globalforestwatch.org/gfw_integrated_alerts/latest/dynamic/{z}/{x}/{y}.png?render_type=encoded'
        ],
        minzoom: 2,
        maxzoom: 12
      }
    },
    legendConfig: {
      enabled: true,
      type: 'basic',
      items: [
        {
          name: 'Detected by a single alert system',
          color: '#eda4c3'
        },
        {
          name: 'High confidence: detected more than once by a single alert system',
          color: '#dc6699'
        },
        {
          name: 'Highest confidence: detected by multiple alert systems',
          color: '#c92a6d'
        }
      ]
    },
    decodeConfig: [
      {
        key: 'startDate',
        required: true
      },
      {
        key: 'endDate',
        required: true
      },
      {
        default: 0,
        key: 'confirmedOnly',
        required: true
      }
    ],
    decodeFunction: `
    // First 6 bits Alpha channel used to individual alert confidence
    // First two bits (leftmost) are GLAD-L
    // Next, 3rd and 4th bits are GLAD-S2
    // Finally, 5th and 6th bits are RADD
    // Bits are either: 00 (0, no alerts), 01 (1, low conf), or 10 (2, high conf)
    // e.g. 00 10 01 00 --> no GLAD-L, high conf GLAD-S2, low conf RADD
    float agreementValue = alpha * 255.;
    float r = color.r * 255.;
    float g = color.g * 255.;
    float b = color.b * 255.;
    float day = r * 255. + g;
    float confidence = floor(b / 100.) - 1.;
    // float confidence = 255.;
    float intensity = mod(b, 100.) * 50.;
    // float intensity = 255.; //this is temporal above one does not work
    if (
      day > 0. &&
      day >= startDayIndex &&
      day <= endDayIndex &&
      agreementValue > 0.
    )
    {
      if (intensity > 255.) {
        intensity = 255.;
      }
      // get high and highest confidence alerts
      float confidenceValue = 0.;
      if (confirmedOnly > 0.) {
        confidenceValue = 255.;
      }
      if (agreementValue == 4. || agreementValue == 16. || agreementValue == 64.) {
        // ONE ALERT LOW CONF: 4,8,16,32,64,128 i.e. 2**(2+n) for n<8
        color.r = 237. / 255.;
        color.g = 164. / 255.;
        color.b = 194. / 255.;
        alpha = (intensity -confidenceValue) / 255.;
      } else if (agreementValue == 8. || agreementValue == 32. || agreementValue ==  128.){
        // ONE HIGH CONF ALERT: 8,32,128 i.e. 2**(2+n) for n<8 and odd
        color.r = 220. / 255.;
        color.g = 102. / 255.;
        color.b = 153. / 255.;
        alpha = intensity / 255.;
      } else {
        // MULTIPLE ALERTS: >0 and not 2**(2+n)
        color.r = 201. / 255.;
        color.g = 42. / 255.;
        color.b = 109. / 255.;
        alpha = intensity / 255.;
      }
    } else {
      alpha = 0.;
    }
    `,
    timelineConfig: {
      step: 7,
      speed: 100,
      interval: 'days',
      dateFormat: 'YYYY-MM-DD',
      // trimEndDate: '{maxDate}', // updated after fetching layer metadata
      // maxDate: '{maxDate}', // updated after fetching layer metadata
      minDate: '2020-08-30', // timeline min date - updated after fetching layer metadata
      minDataDate: '2014-12-31', // layer data min date - updated after fetching layer metadata
      canPlay: true,
      railStyle: {
        background: '#DDD'
      },
      trackStyle: [
        {
          background: '#eda4c3'
        },
        {
          background: '#dc6699'
        }
      ]
    },
    metadata: {
      title: 'Integrated deforestation alerts',
      subtitle: 'layer.integrated-alerts.metadata.subtitle',
      overview: 'layer.integrated-alerts.metadata.overview',
      source: 'layer.integrated-alerts.metadata.source',
    }
  },
  {
    id: 'gain',
    name: 'Tree cover gain',
    config: {
      type: 'raster',
      source: {
        tiles: [
          'https://tiles.globalforestwatch.org/umd_tree_cover_gain_from_height/v20240126/default/{z}/{x}/{y}.png'
        ],
        minzoom: 2,
        maxzoom: 12
      }
    },
    legendConfig: {
      type: 'basic',
      items: [
        { name: 'Tree cover gain', color: '#3F07F5' }
      ]
    },
    decodeConfig: [
      {
        default: '2000-01-01',
        key: 'startDate',
        required: true
      },
      {
        default: '2020-12-31',
        key: 'endDate',
        required: true
      }
    ],
    timelineConfig: {
      step: 5,
      speed: 250,
      interval: 'years',
      dateFormat: 'YYYY',
      trimEndDate: '2020-12-31',
      maxDate: '2020-12-31',
      minDate: '2000-01-01',
      canPlay: false,
      // gain is measured against a baseline year, so only the start handle moves
      disableEndHandle: true,
      description: 'layer.tree-cover-gain.timeline.description',
      railStyle: {
        background: '#DDD'
      },
      trackStyle: [
        {
          background: '#3F07F5'
        },
        {
          background: '#3F07F5'
        }
      ]
    },
    // data is encoded in 5 year periods: blue channel holds the period index
    // (1 -> 2000-2005, 2 -> 2005-2010, 3 -> 2010-2015, 4 -> 2015-2020)
    decodeFunction: `
      // values for creating power scale, domain (input), and range (output)
      float domainMin = 0.;
      float domainMax = 255.;
      float rangeMin = 0.;
      float rangeMax = 255.;

      float exponent = zoom < 13. ? 0.3 + (zoom - 3.) / 20. : 1.;
      float intensity = color.r * 255.;

      // get the min, max, and current values on the power scale
      float minPow = pow(domainMin, exponent - domainMin);
      float maxPow = pow(domainMax, exponent);
      float currentPow = pow(intensity, exponent);

      // get intensity value mapped to range
      float scaleIntensity = ((currentPow - minPow) / (maxPow - minPow) * (rangeMax - rangeMin)) + rangeMin;
      // a value between 0 and 255
      alpha = zoom < 13. ? scaleIntensity / 255. : color.g;

      float year = 1999.0 + ((color.b * 5.) * 255.);
      // map to years
      if (year >= startYear && year <= endYear && year >= 2001.) {
        color.r = 19. / 255.;
        color.g = (72. - zoom + 3. - scaleIntensity / zoom) / 255.;
        color.b = (33. - zoom + 255. - intensity / zoom) / 255.;
        alpha = (8. * intensity) / 255.;
      } else {
        alpha = 0.;
      }
    `,
    metadata: {
      title: 'Tree cover gain',
      subtitle: 'layer.tree-cover-gain.metadata.subtitle',
      dateOfContent: '2000-2020',
      overview: 'layer.tree-cover-gain.metadata.overview',
      source: 'layer.tree-cover-gain.metadata.source'
    }
  },
  {
    id: 'loss',
    name: 'Tree cover loss',
    config: {
      type: 'raster',
      source: {
        tiles: [
          'https://tiles.globalforestwatch.org/umd_tree_cover_loss/v1.13/dynamic/{z}/{x}/{y}.png?tree_cover_density_threshold=30'
        ],
        minzoom: 3,
        maxzoom: 12
      }
    },
    legendConfig: {
      enabled: true
    },
    decodeConfig: [
      {
        default: '2001-01-01',
        key: 'startDate',
        required: true
      },
      {
        default: '2025-12-31',
        key: 'endDate',
        required: true
      }
    ],
    timelineConfig: {
      step: 1,
      speed: 250,
      interval: 'years',
      dateFormat: 'YYYY',
      trimEndDate: '2025-12-31',
      maxDate: '2025-12-31',
      minDate: '2001-01-01',
      canPlay: true,
      railStyle: {
        background: '#DDD'
      },
      trackStyle: [
        {
          background: '#dc6c9a'
        },
        {
          background: '#982d5f'
        }
      ]
    },
    decodeFunction: `
      // values for creating power scale, domain (input), and range (output)
      float domainMin = 0.;
      float domainMax = 255.;
      float rangeMin = 0.;
      float rangeMax = 255.;

      float exponent = zoom < 13. ? 0.3 + (zoom - 3.) / 20. : 1.;
      float intensity = color.r * 255.;

      // get the min, max, and current values on the power scale
      float minPow = pow(domainMin, exponent - domainMin);
      float maxPow = pow(domainMax, exponent);
      float currentPow = pow(intensity, exponent);

      // get intensity value mapped to range
      float scaleIntensity = ((currentPow - minPow) / (maxPow - minPow) * (rangeMax - rangeMin)) + rangeMin;
      // a value between 0 and 255
      alpha = zoom < 13. ? scaleIntensity / 255. : color.g;

      float year = 2000.0 + (color.b * 255.);
      // map to years
      if (year >= startYear && year <= endYear && year >= 2001.) {
        color.r = 220. / 255.;
        color.g = (72. - zoom + 102. - 3. * scaleIntensity / zoom) / 255.;
        color.b = (33. - zoom + 153. - intensity / zoom) / 255.;
      } else {
        alpha = 0.;
      }
    `,
    metadata: {
      title: 'Tree cover loss',
      subtitle: 'layer.tree-cover-loss.metadata.subtitle',
      dateOfContent: '2001-2025',
      disclaimer: 'layer.tree-cover-loss.metadata.disclaimer',
      disclaimerTooltip: 'layer.tree-cover-loss.metadata.disclaimer-tooltip',
      overview: 'layer.tree-cover-loss.metadata.overview',
      source: 'layer.tree-cover-loss.metadata.source'
    }
  },
  {
    id: 'fmus',
    name: 'Forest managment units',
    config: {
      type: 'vector',
      source: {
        type: 'vector',
        tiles: [`${process.env.OTP_API}/fmus/tiles/{z}/{x}/{y}`],
        promoteId: 'id'
      },
      render: {
        layers: [
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['==', ['get', 'iso3_fmu'], 'COD'],
              ['!=', ['get', 'forest_type'], 'cdc']
            ],
            paint: {
              'fill-color': '#5ca2d1',
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            metadata: {
              interactive: false
            },
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['==', ['get', 'iso3_fmu'], 'COD'],
              ['==', ['get', 'forest_type'], 'cdc']
            ],
            paint: {
              'fill-color': '#9dc7e3',
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['==', ['get', 'iso3_fmu'], 'COG']
            ],
            paint: {
              'fill-color': '#7B287D',
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['==', ['get', 'iso3_fmu'], 'CMR']
            ],
            layout: {
              'fill-sort-key': {
                property: 'forest_type',
                type: 'categorical',
                stops: [
                  ['ufa', 1],
                  ['cf', 2],
                  ['vdc', 3]
                ],
                default: 1
              }
            },
            paint: {
              'fill-color': {
                property: 'forest_type',
                type: 'categorical',
                stops: [
                  ['vdc', '#8BC2B5'],
                  ['ufa', '#007A5E'],
                  ['cf', '#00382B']
                ],
                default: '#007A5E'
              },
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['==', ['get', 'iso3_fmu'], 'GAB']
            ],
            paint: {
              'fill-color': {
                property: 'forest_type',
                type: 'categorical',
                stops: [
                  ['cpaet', '#e95800'],
                  ['cfad', '#e9A600']
                ],
                default: '#e95800'
              },

              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['==', ['get', 'iso3_fmu'], 'CAF']
            ],
            paint: {
              'fill-color': '#e9D400',
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['==', ['get', 'iso3_fmu'], 'HND']
            ],
            paint: {
              'fill-color': '#c2185b',
              'fill-opacity': 0.9
            }
          },
          {
            type: 'line',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['!=', ['get', 'forest_type'], 'cdc']
            ],
            paint: {
              'line-color': '#000000',
              'line-opacity': [
                'case',
                ['boolean', ['feature-state', 'hover'], false],
                1,
                0.1
              ],
              'line-width': [
                'case',
                ['boolean', ['feature-state', 'hover'], false],
                2,
                1
              ],
              'line-dasharray': [3, 1]
            }
          },
          {
            type: 'line',
            'source-layer': 'layer0',
            metadata: {
              interactive: false
            },
            filter: [
              'all',
              ['in', ['get', 'iso3_fmu'], ['literal', '{country_iso_codes}']],
              ['==', ['get', 'forest_type'], 'cdc']
            ],
            paint: {
              'line-color': '#000000',
              'line-opacity': 0.1,
              'line-width': 1,
              'line-dasharray': [3, 1]
            }
          }
        ]
      }
    },
    paramsConfig: [
      { key: 'country_iso_codes', default: OTP_COUNTRIES_ISO3, required: true }
    ],
    legendConfig: {
      type: 'basic',
      color: '#e98300',
      // skips a country that is in OTP_COUNTRIES but not yet in FMU_LEGEND
      items: OTP_COUNTRIES_ISO3.map(iso => FMU_LEGEND.find(i => i.iso === iso)).filter(Boolean)
    },
    interactionConfig: {
      enable: true,
      output: [
        {
          column: 'fmu_name',
          label: 'name'
        },
        {
          column: 'forest_type',
          label: 'type'
        },
        {
          column: 'company_na',
          label: 'operator'
        }
      ]
    }
  },
  {
    id: 'fmusdetail',
    name: 'Forest managment units',
    config: {
      type: 'vector',
      source: {
        type: 'vector',
        tiles: [`${process.env.OTP_API}/fmus/tiles/{z}/{x}/{y}`]
      },
      render: {
        layers: [
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['==', 'iso3_fmu', 'COD'],
              ['==', 'operator_id', '{operator_id}']
            ],
            layout: {
              'fill-sort-key': {
                property: 'forest_type',
                type: 'categorical',
                stops: [
                  ['ccf', 1],
                  ['cdc', 2]
                ],
                default: 1
              }
            },
            paint: {
              'fill-color': {
                property: 'forest_type',
                type: 'categorical',
                stops: [
                  ['ccf', '#5ca2d1'],
                  ['cdc', '#9dc7e3'],
                ],
                default: '#5ca2d1'
              },
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['==', 'iso3_fmu', 'COG'],
              ['==', 'operator_id', '{operator_id}']
            ],
            paint: {
              'fill-color': '#7B287D',
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['==', 'iso3_fmu', 'CMR'],
              ['==', 'operator_id', '{operator_id}']
            ],
            layout: {
              'fill-sort-key': {
                property: 'forest_type',
                type: 'categorical',
                stops: [
                  ['ufa', 1],
                  ['cf', 2],
                  ['vdc', 3]
                ],
                default: 1
              }
            },
            paint: {
              'fill-color': {
                property: 'forest_type',
                type: 'categorical',
                stops: [
                  ['vdc', '#8BC2B5'],
                  ['ufa', '#007A5E'],
                  ['cf', '#00382B']
                ],
                default: '#007A5E'
              },
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['==', 'iso3_fmu', 'GAB'],
              ['==', 'operator_id', '{operator_id}']
            ],
            paint: {
              'fill-color': {
                property: 'forest_type',
                type: 'categorical',
                stops: [
                  ['cpaet', '#e95800'],
                  ['cfad', '#e9A600']
                ],
                default: '#e95800'
              },

              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['==', 'iso3_fmu', 'CAF'],
              ['==', 'operator_id', '{operator_id}']
            ],
            paint: {
              'fill-color': '#e9D400',
              'fill-opacity': 0.9
            }
          },
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['==', 'iso3_fmu', 'HND'],
              ['==', 'operator_id', '{operator_id}']
            ],
            paint: {
              'fill-color': '#c2185b',
              'fill-opacity': 0.9
            }
          },
          // clicked features
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: [
              'all',
              ['==', 'id', '{clickId}']
            ],
            paint: {
              'fill-color': '#333'
            }
          },
          // hovered features
          {
            type: 'fill',
            'source-layer': 'layer0',
            filter: ['!=', 'id', '{clickId}'], // Exclude clicked feature
            paint: {
              'fill-color': '#333',
              'fill-opacity': [
                'case',
                ['boolean', ['feature-state', 'hover'], false],
                0.8, // Hover opacity
                0 // do not show
              ]
            }
          }
        ]
      }
    },
    paramsConfig: [
      { key: 'operator_id', default: null, required: true }
    ],
    legendConfig: {},
    interactionConfig: {
      enable: true
    }
  },
  {
    id: 'protected-areas',
    name: 'Protected areas',
    config: {
      type: 'vector',
      source: {
        type: 'vector',
        tiles: [`${process.env.OTP_API}/protected_areas/tiles/{z}/{x}/{y}`]
      },
      render: {
        layers: [
          {
            type: 'fill',
            'source-layer': 'layer0',
            paint: {
              'fill-color': '#CCCCCC',
              'fill-opacity': 1
            }
          }
        ]
      }
    },
    paramsConfig: [],
    legendConfig: {
      type: 'basic',
      items: [
        { name: 'Protected areas', color: '#CCCCCC' }
      ]
    }
  }
];
