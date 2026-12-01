'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Marker, type Map as MapLibreMap } from 'maplibre-gl';
import { useMapContext } from '@/app/(map)/context/map-context';
import { useMarkerContext } from '@/app/(map)/context/marker-context';
import { convertToLngLat } from '@/lib/convert';
import {
    buildMarkerUrl,
    isWithinMapBounds,
    mapPath,
    parseShareParams,
    replaceAddressBar,
} from '@/lib/share-url';

const FLY_TO_ZOOM = 6;
const FALLBACK_PIN_COLOUR = '#fe28f7';

function getPinColour(): string {
    const colour = getComputedStyle(document.documentElement)
        .getPropertyValue('--theme')
        .trim();

    return colour || FALLBACK_PIN_COLOUR;
}

/**
 * Applies a shared marker or position from the URL once per map instance:
 * flies there, opens the marker popup or drops a pin that disappears on the
 * next click on the map.
 */
export function useApplyShareUrl() {
    const { mapInstance, mapMetadata, activeMapId } = useMapContext();
    const { allFeatures, setActivePopupByFeature } = useMarkerContext();
    const router = useRouter();
    const appliedInstanceRef = useRef<MapLibreMap | null>(null);

    useEffect(() => {
        if (!mapInstance || !activeMapId) return;
        if (appliedInstanceRef.current === mapInstance) return;
        appliedInstanceRef.current = mapInstance;

        const meta = mapMetadata[activeMapId];
        const target = parseShareParams(window.location.search);

        if (!meta || !target) return;

        if (target.kind === 'marker') {
            const feature = allFeatures[target.id];

            if (!feature) {
                replaceAddressBar(mapPath(activeMapId));

                return;
            }

            if (feature.properties.map !== activeMapId) {
                router.replace(
                    buildMarkerUrl(feature.properties.map, target.id)
                );

                return;
            }

            const [lng, lat] = feature.geometry.coordinates;

            mapInstance.once('idle', () => {
                mapInstance.flyTo({
                    center: [lng, lat],
                    zoom: FLY_TO_ZOOM,
                    essential: true,
                });
                setActivePopupByFeature(feature);
            });

            return;
        }

        if (!isWithinMapBounds(meta, target.x, target.y)) {
            replaceAddressBar(mapPath(activeMapId));

            return;
        }

        const lngLat = convertToLngLat(meta, target.x, target.y);
        const pin = new Marker({ color: getPinColour() }).setLngLat(lngLat);
        const removePin = () => pin.remove();

        mapInstance.once('idle', () => {
            pin.addTo(mapInstance);
            mapInstance.flyTo({
                center: lngLat,
                zoom: Math.min(FLY_TO_ZOOM, meta.maxOverscaledZoom),
                essential: true,
            });
            mapInstance.once('click', removePin);
        });
    }, [
        mapInstance,
        mapMetadata,
        activeMapId,
        allFeatures,
        setActivePopupByFeature,
        router,
    ]);
}
