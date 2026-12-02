import { useFlyToMarker } from '@/app/(map)/hooks/use-fly-to-marker';
import { useMapContext } from '@/app/(map)/context/map-context';
import styles from '@/app/(map)/components/sidebar/menu/filter/search-results/results.module.css';
import { MarkerSearchResult } from '@/types/marker-search-result';

type Props = {
    results: MarkerSearchResult[];
    activeMapId: string | null;
};

type ResultGroup = {
    key: string;
    title: string;
    category: string;
    mapId: string;
    markerIds: string[];
};

function groupResults(results: MarkerSearchResult[]): ResultGroup[] {
    const grouped = new Map<string, ResultGroup>();

    for (const result of results) {
        const key = `${result.title}::${result.categoryId}::${result.mapId}`;
        let group = grouped.get(key);

        if (!group) {
            group = {
                key,
                title: result.title,
                category: result.categoryId,
                mapId: result.mapId,
                markerIds: [],
            };
            grouped.set(key, group);
        }

        group.markerIds.push(result.markerId);
    }

    return Array.from(grouped.values());
}

export default function Results({ results, activeMapId }: Props) {
    const flyToMarker = useFlyToMarker();
    const { mapMetadata } = useMapContext();
    const groups = groupResults(results);
    const onThisMap = groups.filter((g) => g.mapId === activeMapId);
    const onOtherMaps = groups.filter((g) => g.mapId !== activeMapId);

    const renderGroup = (
        { key, title, category, mapId, markerIds }: ResultGroup,
        showMap: boolean
    ) => (
        <button
            key={key}
            className={styles.result}
            onClick={() => flyToMarker(markerIds[0])}
        >
            <p>
                {title}{' '}
                {markerIds.length > 1 && <span>({markerIds.length})</span>}
            </p>
            <h3>
                {category}
                {showMap && ` · ${mapMetadata[mapId]?.name ?? mapId}`}
            </h3>
        </button>
    );

    return (
        <div className={styles.results}>
            {onThisMap.length > 0 && onOtherMaps.length > 0 && (
                <h2>On This Map</h2>
            )}
            {onThisMap.map((group) => renderGroup(group, false))}
            {onOtherMaps.length > 0 && (
                <h2 className={onThisMap.length > 0 ? styles.section : ''}>
                    Other Maps
                </h2>
            )}
            {onOtherMaps.map((group) => renderGroup(group, true))}
        </div>
    );
}
