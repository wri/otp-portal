import React, { Fragment, useState, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import { sortBy } from 'utils/general';
import dynamic from 'next/dynamic';
import { useIntl } from 'react-intl';

import getBBox from '@turf/bbox';

import modal from 'services/modal';
import { fetchObservationFilterOptions, fetchObservationList } from 'services/observations-list';
import useApi from 'hooks/use-api';
import useDeepCompareEffect from 'hooks/use-deep-compare-effect';
import useUrlFilters from 'hooks/use-url-filters';

import useObservationsMap, { OBSERVATIONS_LEAVES_LAYER_ID } from 'hooks/observations/use-observations-map';
import useObservationsLegend from 'hooks/observations/use-observations-legend';

import Layout from 'components/layout/layout';
import Overview from 'components/observations/overview';
import CheckboxGroup from 'components/form/CheckboxGroup';
import StaticHeader from 'components/ui/static-header';
import Table from 'components/ui/table';
import Filters from 'components/ui/observation-filters';
import Spinner from 'components/ui/spinner';
import StaticTabs from 'components/ui/static-tabs';

import FAAttributions from 'components/map/fa-attributions';

import { FILTERS_REFS, FILTER_RULES } from 'constants/observations';
import { narrowFilterOptions } from 'utils/filter-options';
import {
  tableCheckboxes,
  getColumnHeaders,
  getColumnLabelId,
} from 'constants/observations-column-headers';

const MapSubComponent = dynamic(() => import('components/ui/map-sub-component'), { ssr: false });
const Map = dynamic(() => import('components/map'), { ssr: false });
const Legend = dynamic(() => import('components/map/legend'), { ssr: false });
const Popup = dynamic(() => import('components/map/popup'), { ssr: false });
const MapControls = dynamic(() => import('components/map/map-controls'), { ssr: false });
const ZoomControl = dynamic(() => import('components/map/controls/zoom-control'), { ssr: false });
const LayerManager = dynamic(() => import('components/map/layer-manager'), { ssr: false });

const DEFAULT_COLUMNS = ['date', 'country', 'operator', 'category', 'observation', 'level', 'fmu', 'report'];
const DEFAULT_VIEWPORT = { zoom: 5, latitude: -1.45, longitude: 15 };
const NO_CLUSTER = {};
const NO_OBSERVATIONS = [];
const NO_OPTIONS = {};

const ObservationsPage = (props) => {
  const intl = useIntl();
  const [filters, setFilters] = useUrlFilters();
  const filterOptions = useApi(`observation-filters:${intl.locale}`, () => fetchObservationFilterOptions(intl.locale));
  const observationsRequest = useApi(
    `observations:${intl.locale}:${JSON.stringify(filters)}`,
    () => fetchObservationList(filters, intl.locale)
  );
  const observations = observationsRequest.data || NO_OBSERVATIONS;
  const { loading } = observationsRequest;
  // only the options the other active filters still allow
  const narrowedOptions = useMemo(
    () => narrowFilterOptions(filters, filterOptions.data || NO_OPTIONS, FILTER_RULES),
    [filters, filterOptions.data]
  );
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [viewport, setViewport] = useState(DEFAULT_VIEWPORT);
  const [openCluster, setOpenCluster] = useState(NO_CLUSTER);
  const { layers: observationsLayers, interactiveLayerIds } = useObservationsMap(observations, openCluster, viewport.zoom);
  const observationsLegend = useObservationsLegend();
  const [tab, setTab] = useState('observations-list');
  const [popup, setPopup] = useState(null);
  const [bounds, setBounds] = useState(null);
  const mapRef = useRef(null);
  const makeJumpToStaticHeaderRef = useRef(false);

  useDeepCompareEffect(() => {
    setOpenCluster(NO_CLUSTER);
    setPopup(null);
  }, [filters]);

  useDeepCompareEffect(() => {
    const obsLayer = observationsLayers.find((l) => l.id === 'observations');
    if (obsLayer) {
      const bbox = getBBox(obsLayer.source.data);
      setBounds({
        bbox,
        options: {
          padding: 50,
          maxZoom: 6
        },
      });
    }
  }, [observations]);

  const onCustomAttribute = (e) => {
    e.preventDefault();
    modal.toggleModal(true, {
      children: FAAttributions,
    });
  };

  const triggerChangeTab = (tabValue) => {
    setTab(tabValue);
  };

  const onViewportChange = (mapLocation) => {
    // if zoom level changes (rounding as sometimes is like 4.999999...) then hide open cluster
    if (Math.round(viewport.zoom) != Math.round(mapLocation.zoom)) {
      setOpenCluster(NO_CLUSTER);
    }
    setViewport(mapLocation);
  };

  const onClick = (e) => {
    const clusterProp = openCluster;
    const map = viewport;
    const element = e.originalEvent.target;

    if (e.features && e.features.length && !element.classList?.contains('mapbox-prevent-click')) { // No better way to do this
      const { features, lngLat } = e;
      const feature = features[0];

      const { source, geometry, properties } = features[0];
      const { cluster, cluster_id: clusterId, point_count } = properties;

      if (cluster) {
        if (+clusterId !== +clusterProp.id) {
          if (map.zoom < 12 && point_count > 16) {
            setViewport({
              ...map,
              longitude: lngLat.lng,
              latitude: lngLat.lat,
              zoom: map.zoom + 2
            });
            return;
          }

          const layers = mapRef.current
            .getStyle()
            .layers.filter((l) => l.source === source);

          mapRef.current
            .getSource(source)
            .getClusterLeaves(clusterId, point_count, 0, (error, fts) => {
              if (error) {
                setOpenCluster(NO_CLUSTER);
                return true;
              }

              setOpenCluster({
                id: clusterId,
                coordinates: geometry.coordinates,
                features: sortBy(fts, 'properties.level'),
                layers,
              });

              return fts;
            });
        } else {
          setOpenCluster(NO_CLUSTER);
        }

        if (popup) {
          setPopup(null);
        }
      } else {
        setPopup({
          props: {
            longitude: lngLat.lng,
            latitude: lngLat.lat,
          },
          template: 'observation',
          templateProps: {
            data: feature.properties
          }
        });
        if (feature.layer.id !== OBSERVATIONS_LEAVES_LAYER_ID) {
          setOpenCluster(NO_CLUSTER);
        }
      }
    }
  };

  const jumpToStaticHeader = () => {
    const element = document.querySelector('header.c-static-tabs');
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const onShowObservations = () => {
    let delay = 0;
    if (tab !== 'observations-list') {
      setTab('observations-list');
      delay = 100;
    }

    setTimeout(jumpToStaticHeader, delay);
  };

  const onShowMap = () => {
    if (tab !== 'map-view') {
      setTab('map-view');
      makeJumpToStaticHeaderRef.current = true;
    } else {
      jumpToStaticHeader();
    }
  };

  const onMapLoaded = ({ map }) => {
    mapRef.current = map;

    // Attribution listener
    document
      .getElementById('forest-atlas-attribution')
      .addEventListener('click', onCustomAttribute);

    if (makeJumpToStaticHeaderRef.current) {
      jumpToStaticHeader();
      makeJumpToStaticHeaderRef.current = false;
    }
  };


  const columnHeaders = getColumnHeaders(intl);
  const inputs = tableCheckboxes;

  const tableOptions = inputs.map((column) => ({
    label: intl.formatMessage({ id: getColumnLabelId(column) }),
    value: column,
  }));

  return (
    <Layout
      title="Observations"
      description="Observations description..."
    >
      <StaticHeader
        title={intl.formatMessage({ id: 'observations' })}
        background="/static/images/static-header/bg-observations.jpg"
      />

      <div className="c-section">
        <div className="l-container">
          <div className="row l-row">
            <div className="columns small-12 medium-4">
              <Filters
                options={narrowedOptions}
                filters={filters}
                setFilters={setFilters}
                loading={filterOptions.loading}
                filtersRefs={FILTERS_REFS}
              />
            </div>

            <div className="columns small-12 medium-6 medium-offset-1">
              {/* Overview by category graphs */}
              <Overview
                parsedObservations={observations}
                loading={loading}
                onShowObservations={onShowObservations}
                onShowMap={onShowMap}
              />
            </div>
          </div>
        </div>
      </div>

      <StaticTabs
        options={[
          {
            label: intl.formatMessage({
              id: 'observations.tab.observations-list',
            }),
            value: 'observations-list',
          },
          {
            label: intl.formatMessage({
              id: 'observations.tab.map',
            }),
            value: 'map-view',
          },
        ]}
        selected={tab}
        onChange={triggerChangeTab}
      />

      {tab === 'observations-list' && (
        <section className="c-section -relative">
          <div className="l-container">
            <Spinner isLoading={loading} />
            <div className="c-field -fluid -valid">
              <CheckboxGroup
                className="-single-row -small -secondary"
                name="observations-columns"
                onChange={setColumns}
                properties={{
                  default: columns,
                  name: 'observations-columns',
                }}
                options={tableOptions}
              />
            </div>

            <Table
              className="-fit-to-page"
              sortable
              data={observations}
              options={{
                columns: columnHeaders.filter((header) =>
                  columns.includes(header.accessor)
                ),
                pageSize: 50,
                pagination: true,
                previousText: '<',
                nextText: '>',
                noDataText: intl.formatMessage({
                  id: 'observations.no-data',
                  defaultMessage: 'There are no observations that match your selected criteria'
                }),
                showPageSizeOptions: false,
                loading,
                // Api pagination & sort
                // pages: observations.totalSize,
                // page: this.state.page - 1,
                // manual: true
                defaultSorted: [
                  {
                    id: 'date',
                    desc: true,
                  },
                ],
                showSubComponent: columns.includes('location'),
                subComponent: (row) =>
                  columns.includes('location') && (
                    <MapSubComponent
                      id={row.original.id}
                      language={props.language}
                      location={row.original.location}
                      level={row.original.level}
                    />
                  ),
              }}
            />
          </div>
        </section>
      )}

      {tab === 'map-view' && (
        <div className="c-map-container -static">
          <Spinner isLoading={loading} />
          {/* Map */}
          <Map
            language={props.language}
            // options
            scrollZoom={false}
            // viewport
            viewport={viewport}
            onViewportChange={onViewportChange}
            // Bounds
            bounds={bounds}
            // Interaction
            interactiveLayerIds={interactiveLayerIds}
            onClick={onClick}
            onHover={props.onHover}
            onLoad={onMapLoaded}
            onUnmount={() => (mapRef.current = null)}
            // Options
            customAttribution='<a id="forest-atlas-attribution" href="http://cod.forest-atlas.org/?l=en" rel="noopener noreferrer" target="_blank">Forest Atlas</a>'
          >
            {(map) => (
              <Fragment>
                {/* LAYER MANAGER */}
                {popup && (
                  <Popup
                    popup={popup.props}
                    template={popup.template}
                    templateProps={popup.templateProps}
                    onClose={() => setPopup(null)}
                  />
                )}
                <LayerManager map={map} layers={observationsLayers} />

                <MapControls>
                  <ZoomControl />
                </MapControls>
              </Fragment>
            )}
          </Map>

          {/* LEGEND */}
          <Legend
            layerGroups={observationsLegend}
            expanded={false}
            toolbar={<></>}
            setLayerSettings={() => { }}
          />
        </div>
      )}
    </Layout>
  );
};

ObservationsPage.propTypes = {
  language: PropTypes.string.isRequired
};

export default ObservationsPage;
