'use client';

import { useEffect } from 'react';
import type { MapMouseEvent } from 'maplibre-gl';
import { useMapContext } from '@/app/(map)/context/map-context';
import { extractFeature } from '@/lib/extract-feature';
import { convertToUnit } from '@/lib/convert';
import {
    buildMarkerUrl,
    buildPositionUrl,
    replaceAddressBar,
} from '@/lib/share-url';

/** Reflects the last clicked marker or position in the address bar. */
export function useShareUrlOnClick() {
    const { mapInstance, mapMetadata, activeMapId } = useMapContext();

    useEffect(() => {
        if (!mapInstance || !activeMapId) return;

        const meta = mapMetadata[activeMapId];

        if (!meta) return;

        const onClick = (event: MapMouseEvent) => {
            const feature = extractFeature(mapInstance, event);

            if (feature) {
                replaceAddressBar(
                    buildMarkerUrl(activeMapId, feature.properties.id)
                );

                return;
            }

            const [x, y] = convertToUnit(
                meta,
                event.lngLat.lng,
                event.lngLat.lat
            );

            replaceAddressBar(buildPositionUrl(activeMapId, x, y));
        };

        mapInstance.on('click', onClick);

        return () => {
            mapInstance.off('click', onClick);
        };
    }, [mapInstance, mapMetadata, activeMapId]);
}
