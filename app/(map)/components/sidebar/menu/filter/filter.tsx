'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Category from '@/app/(map)/components/sidebar/menu/filter/category/category';
import Searchbar from '@/app/(shared)/components/searchbar/searchbar';
import { useMarkerContext } from '@/app/(map)/context/marker-context';
import { categoryGroups } from '@/app/(map)/components/sidebar/menu/filter/config';
import Results from '@/app/(map)/components/sidebar/menu/filter/search-results/results';
import MarkerCollectionDisplay from '@/app/(map)/components/sidebar/menu/filter/marker-collection-display/marker-collection-display';
import { useFilterContext } from '@/app/(map)/context/filter-context';
import styles from '@/app/(map)/components/sidebar/menu/filter/filter.module.css';
import { useUpdateActiveMarkerCount } from '@/app/(map)/hooks/use-update-active-marker-count';
import { useMapContext } from '@/app/(map)/context/map-context';
import { useMenuState } from '@/app/(map)/context/menu-state-context';
import { TCategory } from '@/types/category';
import { MarkerSearchResult } from '@/types/marker-search-result';

// Delay before the map follows the query, so it does not flicker while typing.
const MAP_SEARCH_DELAY_MS = 150;

export default function Filter() {
    const {
        allPopups,
        allFeatures,
        setCollectedMarkerIds,
        activeCollectedMarkerCount,
    } = useMarkerContext();
    const {
        activeCategories,
        activeCategoryList,
        setActiveCategories,
        toggleActiveCategory,
        setAllCategories,
        getCategoriesForMap,
        allCategories,
        setSearchMarkerIds,
    } = useFilterContext();
    const { activeMapId } = useMapContext();
    const { isMenuOpen } = useMenuState();
    const [query, setQuery] = useState('');
    const [wasMenuOpen, setWasMenuOpen] = useState(isMenuOpen);
    const isSearching = query.trim() !== '';

    // Closing the panel ends the search, so the map never stays filtered
    // by a query the user can no longer see.
    if (isMenuOpen !== wasMenuOpen) {
        setWasMenuOpen(isMenuOpen);
        if (!isMenuOpen) setQuery('');
    }

    useUpdateActiveMarkerCount();

    const mapCategorySet = useMemo(
        () => new Set(getCategoriesForMap(activeMapId ?? '')),
        [activeMapId, getCategoriesForMap]
    );

    const results = useMemo((): MarkerSearchResult[] => {
        if (!isSearching) return [];

        const q = query.toLowerCase();
        const matches: MarkerSearchResult[] = [];

        for (const [markerId, categories] of Object.entries(allPopups)) {
            const mapId = allFeatures[markerId]?.properties.map;

            if (!mapId) continue;

            for (const [categoryId, items] of Object.entries(categories)) {
                if (!allCategories.includes(categoryId as TCategory)) continue;

                for (const [itemId, item] of Object.entries(items)) {
                    const text =
                        `${item.title ?? ''} ${item.subtitle ?? ''}`.toLowerCase();

                    if (text.includes(q)) {
                        matches.push({
                            markerId,
                            mapId,
                            categoryId,
                            itemId,
                            title: item.title,
                            subtitle: item.subtitle,
                        });
                    }
                }
            }
        }

        return matches;
    }, [isSearching, query, allPopups, allFeatures, allCategories]);

    useEffect(() => {
        if (!isSearching) {
            setSearchMarkerIds(null);

            return;
        }

        const timeout = setTimeout(
            () => setSearchMarkerIds(new Set(results.map((r) => r.markerId))),
            MAP_SEARCH_DELAY_MS
        );

        return () => clearTimeout(timeout);
    }, [isSearching, results, setSearchMarkerIds]);

    // The panel unmounts when closed on mobile, which also ends the search.
    useEffect(() => () => setSearchMarkerIds(null), [setSearchMarkerIds]);

    const mapActiveCategoryCount = useMemo(
        () =>
            activeCategoryList.filter((cat) => mapCategorySet.has(cat)).length,
        [activeCategoryList, mapCategorySet]
    );

    const toggleAllCategories = useCallback(() => {
        if (mapActiveCategoryCount < mapCategorySet.size)
            return setAllCategories(true);

        return setAllCategories(false);
    }, [mapActiveCategoryCount, mapCategorySet.size, setAllCategories]);

    const toggleAllCategoriesText = useMemo(() => {
        return mapActiveCategoryCount < mapCategorySet.size
            ? 'Show All Markers'
            : 'Hide All Markers';
    }, [mapActiveCategoryCount, mapCategorySet.size]);

    const showResetCollectionButton = useMemo(() => {
        return activeCollectedMarkerCount > 0;
    }, [activeCollectedMarkerCount]);

    const resetCollection = useCallback(() => {
        setCollectedMarkerIds(new Set([]));
    }, [setCollectedMarkerIds]);

    return (
        <>
            <Searchbar value={query} onSearchAction={setQuery} />
            {!isSearching && <MarkerCollectionDisplay />}
            {!isSearching && (
                <div
                    className={`${styles.buttonGroupHorizontal} ${!showResetCollectionButton && styles.noGap}`}
                    id="buttonGroupHorizontal"
                >
                    <button
                        className={`outline ${styles.button}`}
                        onClick={toggleAllCategories}
                        id="toggleAllCategories"
                    >
                        {toggleAllCategoriesText}
                    </button>
                    <button
                        className={`outline ${styles.button} ${!showResetCollectionButton && styles.hidden}`}
                        onClick={resetCollection}
                    >
                        Reset Collection
                    </button>
                </div>
            )}
            {!isSearching &&
                categoryGroups.map((group) => {
                    const filteredEntries = group.entries.filter(({ id }) =>
                        mapCategorySet.has(id)
                    );

                    if (filteredEntries.length === 0) return null;

                    const anyActive = filteredEntries.some(
                        ({ id }) => activeCategories[id]
                    );
                    const allActive = filteredEntries.every(
                        ({ id }) => activeCategories[id]
                    );

                    const toggleAll = () => {
                        setActiveCategories((prev) => {
                            const next = { ...prev };
                            const nextValue = !allActive;

                            group.entries.forEach(
                                (entry) => (next[entry.id] = nextValue)
                            );

                            return next;
                        });
                    };

                    const entries = filteredEntries.map(({ label, id }) => ({
                        label,
                        isActive: !!activeCategories[id],
                        onToggle: () => toggleActiveCategory(id),
                    }));

                    return (
                        <Category
                            key={group.title}
                            title={group.title}
                            isActive={anyActive}
                            onToggle={toggleAll}
                            entries={entries}
                        />
                    );
                })}
            {isSearching &&
                (results.length === 0 ? (
                    <p>No matches. (´•︵•`)</p>
                ) : (
                    <Results results={results} activeMapId={activeMapId} />
                ))}
        </>
    );
}
