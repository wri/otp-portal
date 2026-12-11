import React, { Fragment, useEffect, useMemo, useReducer, useRef } from 'react';
import PropTypes from 'prop-types';
import { debounce } from 'utils/general';
import { useIntl } from 'react-intl';
import { useRouter } from 'next/router';

import { fetchOperatorsRanking } from 'services/operators-ranking';
import { fetchIntegratedAlertsSettings } from 'components/map/integrated-alerts-layer';
import useApi from 'hooks/use-api';
import useRankingMap from 'hooks/operators/use-ranking-map';
import {
  RankingProvider,
  initRankingState,
  rankingReducer,
  setOperatorsUrl
} from 'hooks/operators/use-ranking-state';
import useUser from 'hooks/use-user';

import modal from 'services/modal';

import Layout from 'components/layout/layout';
import Sidebar from 'components/ui/sidebar';
import Map from 'components/map';
import LayerManager from 'components/map/layer-manager';
import Popup from 'components/map/popup';
import Legend from 'components/map/legend';
import FAAttributions from 'components/map/fa-attributions';

import MapControls from 'components/map/map-controls';
import ZoomControl from 'components/map/controls/zoom-control';

import OperatorsFilters from 'components/operators/filters';
import OperatorsTable from 'components/operators/table';

import { BASEMAP_LAYERS, getOtpCountriesLayerFilter } from 'constants/layers';

const NO_OPERATORS = [];

function OperatorsPage({ language, operators: serverOperators }) {
  const router = useRouter();
  const intl = useIntl();
  const { isMobile } = useUser().userAgent;
  const [state, dispatch] = useReducer(rankingReducer, { query: router.query, isMobile }, initRankingState);
  const { map, sidebar } = state;

  // phones get the page without the list and load it here
  const lazyRanking = useApi(serverOperators ? null : `ranking:${intl.locale}`, () => fetchOperatorsRanking(intl.locale));
  const operators = serverOperators || lazyRanking.data || NO_OPERATORS;
  const operatorsLoading = !serverOperators && lazyRanking.loading;
  const ranking = useMemo(
    () => ({ state, dispatch, operators, operatorsLoading }),
    [state, operators, operatorsLoading]
  );

  const {
    activeCountries,
    activeLayers,
    activeInteractiveLayers,
    activeInteractiveLayersIds,
    popup,
    legendLayers
  } = useRankingMap(state);

  // the location also goes into the URL, so a shared link opens the same view
  const updateMapLocation = (mapLocation) => {
    dispatch({ type: 'map', payload: mapLocation });
    setOperatorsUrl(mapLocation);
  };
  const mapRef = useRef(null);

  const onCustomAttribute = (e) => {
    e.preventDefault();
    modal.toggleModal(true, {
      children: FAAttributions
    });
  };

  useEffect(() => {
    // the state starts from the URL's location; this fills in the one it lacks
    setOperatorsUrl(map);
    fetchIntegratedAlertsSettings().then(
      (settings) => dispatch({ type: 'integratedAlerts', payload: settings }),
      console.error
    );

    return () => {
      // Attribution listener cleanup
      const attribution = document.getElementById('forest-atlas-attribution');
      if (attribution) {
        attribution.removeEventListener('click', onCustomAttribute);
      }
    };
  }, []);

  useEffect(() => {
    if (mapRef.current && activeCountries !== undefined) {
      mapRef.current.setFilter("otp_countries", getOtpCountriesLayerFilter(activeCountries));
    }
  }, [activeCountries]);

  useEffect(() => {
    if (mapRef.current && sidebar.open !== undefined) {
      mapRef.current.resize();
    }
  }, [sidebar.open]);

  const onClick = (e) => {
    const element = e.originalEvent.target;
    if (e.features && e.features.length && !element.classList?.contains('mapbox-prevent-click')) {
      const features = JSON.parse(JSON.stringify(e.features));
      const lngLat = JSON.parse(JSON.stringify(e.lngLat));
      dispatch({ type: 'interactions', payload: { features, lngLat } });
    } else {
      dispatch({ type: 'interactions', payload: {} });
    }
  };

  const onLoad = ({ map }) => {
    const countriesLayer = BASEMAP_LAYERS.find(x => x.id === 'otp_countries');
    if (countriesLayer) {
      map.addLayer(countriesLayer);
    }
    mapRef.current = map;
    document.getElementById('forest-atlas-attribution').addEventListener('click', onCustomAttribute);
  };

  const setMapLocation = debounce((mapLocation) => {
    updateMapLocation(mapLocation);
  }, 700);

  const { open } = sidebar;

  return (
    <Layout
      title="Operators"
      description="Operators description..."
      className="-fullscreen"
      footer={false}
    >
      <div className="c-section -map">
        <Sidebar
          open={open}
          name={intl.formatMessage({ id: 'transparency_ranking' })}
          onToggle={(o) => {
            dispatch({ type: 'sidebar', payload: { open: o } });
          }}
        >
          <RankingProvider value={ranking}>
            <OperatorsFilters />
            <OperatorsTable />
          </RankingProvider>
        </Sidebar>

        <div className="c-map-container -absolute" style={{ width: `calc(100% - ${open ? 800 : 50}px)`, left: open ? 800 : 50 }}>
          {/* Map */}
          <Map
            language={language}

            // viewport
            viewport={map}
            onViewportChange={setMapLocation}

            // Interaction
            interactiveLayerIds={activeInteractiveLayersIds}
            onClick={onClick}
            onLoad={onLoad}
            customAttribution='<a id="forest-atlas-attribution" href="http://cod.forest-atlas.org/?l=en" rel="noopener noreferrer" target="_blank">Forest Atlas</a>'
          >
            {map => (
              <Fragment>
                <MapControls>
                  <ZoomControl />
                </MapControls>

                <Popup
                  popup={popup}
                  template="fmus"
                  templateProps={{
                    layers: activeInteractiveLayers
                  }}
                  onClose={() => dispatch({ type: 'interactions', payload: {} })}
                />
                {/* LAYER MANAGER */}
                <LayerManager
                  map={map}
                  layers={activeLayers}
                />
              </Fragment>
            )}
          </Map>

          <Legend
            layerGroups={legendLayers}
            expanded={false}
            setLayerSettings={(payload) => dispatch({ type: 'layerSettings', payload })}
          />
        </div>
      </div>
    </Layout>
  );
}

// Phones get the page without the ranking and load it in the browser
OperatorsPage.getInitialProps = async ({ userAgent, language }) => {
  if (userAgent.isMobile) return { operators: null };

  const operators = await fetchOperatorsRanking(language).catch((error) => {
    console.error(error);
    return [];
  });
  return { operators };
};

OperatorsPage.propTypes = {
  language: PropTypes.string.isRequired,
  operators: PropTypes.array
};

export default OperatorsPage;
