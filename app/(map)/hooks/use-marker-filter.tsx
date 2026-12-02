'use client';

import { useMemo } from 'react';
import { ExpressionSpecification } from '@maplibre/maplibre-gl-style-spec';
import { categories } from '@/types/category';
import { useFilterContext } from '@/app/(map)/context/filter-context';
import { useMapContext } from '@/app/(map)/context/map-context';

export function useMarkerFilter(): ExpressionSpecification {
    const { activeCategoryList, searchMarkerIds } = useFilterContext();
    const { activeMapId } = useMapContext();

    return useMemo<ExpressionSpecification>(() => {
        if (!activeMapId) return ['boolean', false];

        const mapFilter: ExpressionSpecification = [
            '==',
            ['get', 'map'],
            activeMapId,
        ];

        // An active search shows exactly its matches, whatever the categories.
        if (searchMarkerIds) {
            return [
                'all',
                mapFilter,
                ['in', ['get', 'id'], ['literal', [...searchMarkerIds]]],
            ];
        }

        if (activeCategoryList.length === 0) {
            return ['all', mapFilter, ['boolean', false]];
        }

        if (activeCategoryList.length === categories.length) {
            return mapFilter;
        }

        const categoryFilter: ExpressionSpecification = [
            'any',
            ...activeCategoryList.map(
                (cat) =>
                    [
                        'in',
                        cat,
                        ['get', 'categories'],
                    ] as ExpressionSpecification
            ),
        ];

        return ['all', mapFilter, categoryFilter];
    }, [activeMapId, activeCategoryList, searchMarkerIds]);
}
