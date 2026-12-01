'use client';

import { useEffect, useRef } from 'react';
import type { MapTouchEvent, Point } from 'maplibre-gl';
import { useMapContext } from '@/app/(map)/context/map-context';
import { useMarkerContext } from '@/app/(map)/context/marker-context';
import { MarkerLayerEvent } from '@/types/marker-layer-event';
import { extractFeature } from '@/lib/extract-feature';

const LONG_PRESS_MS = 500;
// Fingers wobble while held still, so only a real drag cancels a long-press.
const LONG_PRESS_MOVE_TOLERANCE_PX = 10;
// Mobile browsers (e.g. Chrome on Android) also fire `contextmenu` on a
// long-press. Within this window after a touch it is left to the long-press,
// otherwise the marker would be toggled twice and end up unchanged.
const TOUCH_CONTEXT_MENU_WINDOW_MS = 1000;

export function useMapLibreMapEventRegister() {
    const { mapInstance } = useMapContext();
    const { setCollectedMarkerIds } = useMarkerContext();
    const { activePopup, setActivePopupByFeature } = useMarkerContext();
    const longPressTimerIdRef = useRef<number | null>(null);
    const longPressStartRef = useRef<Point | null>(null);
    const lastTouchAtRef = useRef(0);

    useEffect(() => {
        if (!mapInstance) return;

        const toggleCollected = (id: string) => {
            setCollectedMarkerIds((prev) => {
                const next = new Set(prev);

                if (next.has(id)) {
                    next.delete(id);
                } else {
                    next.add(id);
                }

                return next;
            });
        };

        const cancelLongPress = () => {
            const id = longPressTimerIdRef.current;

            if (id !== null) {
                window.clearTimeout(id);
                longPressTimerIdRef.current = null;
            }

            longPressStartRef.current = null;
        };

        const onClick = (event: MarkerLayerEvent) => {
            const feature = extractFeature(mapInstance, event);

            if (!feature) return;
            const markerId = feature.properties.id as string;

            if (activePopup && activePopup.featureId === markerId) {
                return setActivePopupByFeature(null);
            }

            setActivePopupByFeature(feature);
        };

        const onContextMenu = (event: MarkerLayerEvent) => {
            const feature = extractFeature(mapInstance, event);

            if (!feature) return;
            event.preventDefault();

            const isFromTouch =
                Date.now() - lastTouchAtRef.current <
                TOUCH_CONTEXT_MENU_WINDOW_MS;

            if (isFromTouch) return;
            toggleCollected(String(feature.properties.id));
        };

        const onTouchStart = (event: MarkerLayerEvent) => {
            lastTouchAtRef.current = Date.now();
            cancelLongPress();

            const touchEvent = event as MapTouchEvent;

            if (touchEvent.originalEvent.touches.length !== 1) return;

            const feature = extractFeature(mapInstance, event);

            if (!feature) return;
            const id = String(feature.properties.id);
            const start = event.point;

            longPressStartRef.current = start;
            longPressTimerIdRef.current = window.setTimeout(() => {
                longPressTimerIdRef.current = null;
                longPressStartRef.current = null;
                toggleCollected(id);
            }, LONG_PRESS_MS);
        };

        const onTouchMove = (event: MapTouchEvent) => {
            const start = longPressStartRef.current;

            if (!start) return;

            const isMultiTouch = event.originalEvent.touches.length !== 1;
            const movedTooFar =
                start.dist(event.point) > LONG_PRESS_MOVE_TOLERANCE_PX;

            if (isMultiTouch || movedTooFar) cancelLongPress();
        };

        const onTouchEnd = () => {
            lastTouchAtRef.current = Date.now();
            cancelLongPress();
        };

        mapInstance.on('click', 'markers-layer', onClick);
        mapInstance.on('contextmenu', 'markers-layer', onContextMenu);
        mapInstance.on('touchstart', 'markers-layer', onTouchStart);
        mapInstance.on('touchmove', onTouchMove);
        mapInstance.on('touchend', onTouchEnd);
        mapInstance.on('touchcancel', onTouchEnd);

        return () => {
            cancelLongPress();
            mapInstance.off('click', 'markers-layer', onClick);
            mapInstance.off('contextmenu', 'markers-layer', onContextMenu);
            mapInstance.off('touchstart', 'markers-layer', onTouchStart);
            mapInstance.off('touchmove', onTouchMove);
            mapInstance.off('touchend', onTouchEnd);
            mapInstance.off('touchcancel', onTouchEnd);
        };
    }, [
        activePopup,
        mapInstance,
        setActivePopupByFeature,
        setCollectedMarkerIds,
    ]);
}
