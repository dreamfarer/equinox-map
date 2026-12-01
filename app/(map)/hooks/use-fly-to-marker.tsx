import { useMarkerContext } from '@/app/(map)/context/marker-context';
import { useCallback } from 'react';
import { useMapContext } from '@/app/(map)/context/map-context';
import { useRouter } from 'next/navigation';
import { buildMarkerUrl, replaceAddressBar } from '@/lib/share-url';

type FlyToMarkerOptions = {
    /** Reflect the marker in the address bar when it is on the active map. */
    updateUrl?: boolean;
};

export function useFlyToMarker() {
    const { allFeatures, setActivePopupByFeature } = useMarkerContext();
    const { mapInstance, activeMapId } = useMapContext();
    const router = useRouter();

    return useCallback(
        (markerId: string, { updateUrl = true }: FlyToMarkerOptions = {}) => {
            const feature = allFeatures[markerId];

            if (!feature) return;

            const targetMapId = feature.properties.map;

            // Another map is loaded through the URL, which flies to the
            // marker once the new map is ready.
            if (targetMapId !== activeMapId) {
                router.replace(buildMarkerUrl(targetMapId, markerId));

                return;
            }

            if (!mapInstance) return;
            const [lng, lat] = feature.geometry.coordinates;

            mapInstance.flyTo({
                center: [lng, lat],
                zoom: 6,
                essential: true,
            });
            setActivePopupByFeature(feature);

            if (updateUrl) {
                replaceAddressBar(buildMarkerUrl(targetMapId, markerId));
            }
        },
        [allFeatures, mapInstance, activeMapId, setActivePopupByFeature, router]
    );
}
