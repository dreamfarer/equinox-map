'use client';

import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import { getMapBoundsLatLng, vhToPx, remToPx } from '@/lib/convert';
import { useMapContext } from '@/app/(map)/context/map-context';
import { useMarkerContext } from '@/app/(map)/context/marker-context';

// Since v6 the worker has to be pointed at explicitly when bundled. Turbopack
// does emit it, but under a content-hashed name, which breaks the relative
// `./maplibre-gl-shared.mjs` import the worker starts with. `npm run build:worker`
// copies both files to `public/maplibre/` instead, where they stay side by side.
setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

export function useMapLibreMap() {
    const { mapContainer, mapMetadata, activeMapId, setMapInstance } =
        useMapContext();
    const { setActivePopupByFeature } = useMarkerContext();

    const mapRef = useRef<MapLibreMap | null>(null);

    useEffect(() => {
        const el = mapContainer;

        if (!el || !mapMetadata || !activeMapId) return;

        const meta = mapMetadata[activeMapId];

        if (!meta) return;

        const isDev = process.env.NODE_ENV === 'development';
        const tiles = isDev ? meta.devUrl : meta.prodUrl;
        const bounds = getMapBoundsLatLng(meta);

        let wasMobile = el.offsetWidth < 768;

        const map = new MapLibreMap({
            container: el,
            style: {
                version: 8,
                sources: {
                    gameMap: {
                        type: 'raster',
                        tiles: [tiles],
                        tileSize: meta.tileSize,
                        scheme: 'xyz',
                        maxzoom: meta.maxZoom,
                        bounds,
                        attribution: meta.attribution,
                    },
                },
                layers: [
                    { id: 'gameMapLayer', type: 'raster', source: 'gameMap' },
                ],
            },
            zoom: meta.initZoom,
            minZoom: meta.minZoom,
            maxZoom: meta.maxOverscaledZoom,
            interactive: true,
            bearingSnap: 0,
            pitchWithRotate: false,
            dragRotate: false,
            renderWorldCopies: false,
            doubleClickZoom: false,
            attributionControl: false,
            fadeDuration: 0,
            transformRequest: (url) => ({ url }),
        });

        mapRef.current = map;

        const centreForLayout = (mobile: boolean) => {
            requestAnimationFrame(() => {
                map.resize();
                const padding = mobile
                    ? { top: 0, right: 0, bottom: vhToPx(40), left: 0 }
                    : { top: 0, right: 0, bottom: 0, left: remToPx(26.25) };

                map.setPadding(padding);
                map.fitBounds(bounds, { maxZoom: meta.maxZoom, linear: true });
            });
        };

        const ro = new ResizeObserver((entries) => {
            const { width } = entries[0].contentRect;
            const isMobile = width < 768;

            if (isMobile !== wasMobile) {
                wasMobile = isMobile;
                centreForLayout(isMobile);
            }
        });

        map.touchZoomRotate.disableRotation();
        map.scrollZoom.enable();
        centreForLayout(wasMobile);
        ro.observe(el);

        setMapInstance?.(map);

        return () => {
            setMapInstance?.(null);
            setActivePopupByFeature?.(null);
            ro.disconnect();
            map.remove();
            mapRef.current = null;
        };
    }, [
        mapContainer,
        mapMetadata,
        activeMapId,
        setMapInstance,
        setActivePopupByFeature,
    ]);

    return mapRef;
}
