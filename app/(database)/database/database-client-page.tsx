'use client';

import { useMemo, useState } from 'react';
import styles from '@/app/(database)/database/page.module.css';
import Searchbar from '@/app/(shared)/components/searchbar/searchbar';
import PatchLink from '@/app/(shared)/components/patch-link/patch-link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { FunnelIcon, MapTrifoldIcon } from '@phosphor-icons/react';
import DatabaseTile from '@/app/(database)/components/database-tile';
import FilterMenu from '@/app/(database)/components/filter-menu';
import ActiveFilters from '@/app/(database)/components/active-filters';
import { useDatabaseContext } from '@/app/(database)/context/database-context';
import { DatabaseProvider } from '@/app/(database)/context/database-context';
import { DatabaseItem } from '@/types/database-item';
import { Filter, FilterOptions } from '@/types/filter';

type Props = {
    allDatabaseItems: DatabaseItem[];
    filterOptions: FilterOptions;
};

function Content() {
    const { filteredDatabaseItems, writeSearchQuery } = useDatabaseContext();
    const router = useRouter();
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <button
                    id="navigateToMapButton"
                    onClick={() => router.push('/')}
                    className={`outline ${styles.iconButton} ${styles.left}`}
                    aria-label="Navigate back to the interactive map"
                >
                    <MapTrifoldIcon size="2em" />
                </button>
                <Searchbar
                    onSearchAction={writeSearchQuery}
                    className={styles.searchbar}
                />
                <div className={styles.right}>
                    <PatchLink className={styles.patch} />
                    <button
                        id="filter"
                        onClick={() => setIsFilterOpen((prev) => !prev)}
                        className={`outline ${styles.iconButton}`}
                        aria-label="Filter the clothing and tack database"
                    >
                        <FunnelIcon size="2em" />
                    </button>
                </div>
                {isFilterOpen && <FilterMenu />}
            </div>
            <ActiveFilters />
            <div className={styles.grid}>
                {filteredDatabaseItems.map((item) => (
                    <DatabaseTile key={item.id} {...item} />
                ))}
            </div>
        </div>
    );
}

export default function DatabaseClientPage({
    allDatabaseItems,
    filterOptions,
}: Props) {
    const urlParameters = useSearchParams();
    const pathname = usePathname();

    const filter = useMemo(() => {
        const filter: Filter = new Map();
        const params = new URLSearchParams(urlParameters.toString());

        filterOptions.forEach((options, category) => {
            const selected = new Set(params.getAll(category));
            const optionMap = new Map<string, string | boolean>();

            options.forEach((option) => {
                optionMap.set(option, selected.has(option));
            });
            filter.set(category, optionMap);
        });

        /* Special handling for reputation and cost */
        ['reputation', 'cost'].forEach((category) => {
            const optionMap = new Map<string, string | boolean>();
            const options =
                filterOptions.get(
                    category === 'reputation' ? 'faction' : 'currency'
                ) ?? [];

            options.forEach((option) => optionMap.set(option, ''));
            params.getAll(category).forEach((val) => {
                const [key, amount] = val.split(':');

                if (key && amount !== undefined) {
                    optionMap.set(key, amount);
                }
            });
            filter.set(category, optionMap);
        });

        return filter;
    }, [urlParameters, filterOptions]);

    return (
        <DatabaseProvider
            allDatabaseItems={allDatabaseItems}
            filter={filter}
            urlParameters={urlParameters}
            pathname={pathname}
        >
            <Content />
        </DatabaseProvider>
    );
}
