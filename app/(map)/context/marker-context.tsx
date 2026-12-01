'use client';

import {
    createContext,
    useContext,
    useMemo,
    ReactNode,
    useState,
    useCallback,
    Dispatch,
    SetStateAction,
} from 'react';
import { CategoryPayloads, Popups } from '@/types/popup';
import { TMarkerFeatureCollection } from '@/types/marker-feature-collection';
import { TMarkerFeature } from '@/types/marker-feature';
import { calculatePopupOffset } from '@/lib/popup-utility';
import { useLocalStorage } from '@/app/(map)/hooks/use-local-storage';

type ActivePopup = {
    featureId: string;
    lngLat: [number, number];
    offset: Record<string, [number, number]>;
    content: CategoryPayloads;
};

type MarkerContextValue = {
    activePopup: ActivePopup | null;
    setActivePopupByFeature: (feature: TMarkerFeature | null) => void;
    collectedMarkerIds: Set<string>;
    setCollectedMarkerIds: Dispatch<SetStateAction<Set<string>>>;
    activeMarkerCount: number;
    setActiveMarkerCount: Dispatch<SetStateAction<number>>;
    activeCollectedMarkerCount: number;
    setActiveCollectedMarkerCount: Dispatch<SetStateAction<number>>;
    allPopups: Popups;
    allMarkers: TMarkerFeatureCollection;
    allFeatures: Record<string, TMarkerFeature>;
    allMarkerIdsByCategory: Record<string, Set<string>>;
    allMarkerIdsByCategoryAndMap: Record<string, Record<string, Set<string>>>;
    allMarkerCountByMap: Record<string, number>;
};

type MarkerProviderProps = {
    children: ReactNode;
    allPopups: Popups;
    allMarkers: TMarkerFeatureCollection;
};

const MarkerContext = createContext<MarkerContextValue | null>(null);

function resolveCollectedMarkerIds(
    stored: string[] | undefined,
    allFeatures: Record<string, TMarkerFeature>
): Set<string> {
    return new Set(
        (stored ?? []).filter((id) => Object.hasOwn(allFeatures, id))
    );
}

export function MarkerProvider({
    children,
    allPopups,
    allMarkers,
}: Readonly<MarkerProviderProps>) {
    const [activePopup, setActivePopup] = useState<ActivePopup | null>(null);
    const [activeMarkerCount, setActiveMarkerCount] = useState(0);
    const [activeCollectedMarkerCount, setActiveCollectedMarkerCount] =
        useState(0);
    const [storedCollectedMarkerIds, setStoredCollectedMarkerIds] =
        useLocalStorage<string[]>('collected-marker-ids');

    const allFeatures = useMemo(() => {
        const map = {} as Record<string, TMarkerFeature>;

        allMarkers.features.forEach((feature) => {
            map[feature.properties.id] = feature;
        });

        return map;
    }, [allMarkers]);

    const allMarkerIdsByCategory = useMemo(() => {
        const map = {} as Record<string, Set<string>>;

        for (const feature of allMarkers.features) {
            const id = feature.properties.id;

            for (const cat of feature.properties.categories ?? []) {
                if (!map[cat]) map[cat] = new Set<string>();
                map[cat].add(id);
            }
        }

        return map;
    }, [allMarkers]);

    const allMarkerIdsByCategoryAndMap = useMemo(() => {
        const result = {} as Record<string, Record<string, Set<string>>>;

        for (const feature of allMarkers.features) {
            const { id, map: mapId, categories } = feature.properties;

            if (!result[mapId]) result[mapId] = {};

            for (const cat of categories ?? []) {
                if (!result[mapId][cat]) result[mapId][cat] = new Set<string>();
                result[mapId][cat].add(id);
            }
        }

        return result;
    }, [allMarkers]);

    const allMarkerCountByMap = useMemo(() => {
        const result = {} as Record<string, number>;

        for (const feature of allMarkers.features) {
            const mapId = feature.properties.map;

            result[mapId] = (result[mapId] ?? 0) + 1;
        }

        return result;
    }, [allMarkers]);

    const collectedMarkerIds = useMemo(
        () => resolveCollectedMarkerIds(storedCollectedMarkerIds, allFeatures),
        [storedCollectedMarkerIds, allFeatures]
    );

    const setCollectedMarkerIds = useCallback<
        Dispatch<SetStateAction<Set<string>>>
    >(
        (action) => {
            setStoredCollectedMarkerIds((stored) => [
                ...(action instanceof Function
                    ? action(resolveCollectedMarkerIds(stored, allFeatures))
                    : action),
            ]);
        },
        [allFeatures, setStoredCollectedMarkerIds]
    );

    const setActivePopupByFeature = useCallback(
        (feature: TMarkerFeature | null) => {
            if (!feature) {
                setActivePopup(null);

                return;
            }

            const featureId = feature.properties.id;

            setActivePopup({
                featureId,
                lngLat: feature.geometry.coordinates as [number, number],
                offset: calculatePopupOffset(feature.properties.anchor),
                content: allPopups[featureId],
            });
        },
        [allPopups]
    );

    const contextValue = useMemo<MarkerContextValue>(
        () => ({
            activePopup,
            setActivePopupByFeature,
            collectedMarkerIds,
            setCollectedMarkerIds,
            activeMarkerCount,
            setActiveMarkerCount,
            activeCollectedMarkerCount,
            setActiveCollectedMarkerCount,
            allPopups,
            allMarkers,
            allFeatures,
            allMarkerIdsByCategory,
            allMarkerIdsByCategoryAndMap,
            allMarkerCountByMap,
        }),
        [
            activePopup,
            setActivePopupByFeature,
            collectedMarkerIds,
            setCollectedMarkerIds,
            activeMarkerCount,
            activeCollectedMarkerCount,
            allPopups,
            allMarkers,
            allFeatures,
            allMarkerIdsByCategory,
            allMarkerIdsByCategoryAndMap,
            allMarkerCountByMap,
        ]
    );

    return <MarkerContext value={contextValue}>{children}</MarkerContext>;
}

export function useMarkerContext() {
    const context = useContext(MarkerContext);

    if (!context)
        throw new Error(
            'useMarkerContext must be used inside <MarkerProvider>'
        );

    return context;
}
