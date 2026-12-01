'use client';

import ReactPopup from '@/app/(map)/components/popup/react-popup';
import Popup from '@/app/(map)/components/popup/popup';
import { useMapContext } from '@/app/(map)/context/map-context';
import { useMapLibreMap } from '@/app/(map)/hooks/use-map-libre-map';
import { useMapLibreMapEventRegister } from '@/app/(map)/hooks/use-map-libre-map-event-register';
import { useMapLibreMapLayerRegister } from '@/app/(map)/hooks/use-map-libre-map-layer-register';
import { useMarkerContext } from '@/app/(map)/context/marker-context';
import { useUpdateCollectedMarkers } from '@/app/(map)/hooks/use-update-collected-markers';
import { useMarkerHover } from '@/app/(map)/hooks/use-marker-hover';
import { useTileBackground } from '@/app/(map)/hooks/use-tile-background';
import { useApplyShareUrl } from '@/app/(map)/hooks/use-apply-share-url';
import { useShareUrlOnClick } from '@/app/(map)/hooks/use-share-url-on-click';
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from '@/app/(map)/components/map.module.css';
import { useEffect } from 'react';

type Props = {
    initialMap: string;
};

export default function Map({ initialMap }: Props) {
    const { mapInstance, setMapContainer, setActiveMapId } = useMapContext();
    const { activePopup } = useMarkerContext();

    useEffect(() => {
        setActiveMapId(initialMap);
    }, [initialMap, setActiveMapId]);

    useMapLibreMap();
    useMapLibreMapLayerRegister();
    useMapLibreMapEventRegister();
    useUpdateCollectedMarkers();
    useMarkerHover();
    useTileBackground();
    useApplyShareUrl();
    useShareUrlOnClick();

    return (
        <div className={styles.fullScreen}>
            <div
                id="map"
                ref={setMapContainer}
                className={`${styles.fullScreen} ${styles.map}`}
            />

            {mapInstance && activePopup && (
                <ReactPopup>
                    <Popup />
                </ReactPopup>
            )}
        </div>
    );
}
