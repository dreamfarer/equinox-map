import { MapMetadata } from '@/types/map-metadata';

export type ShareTarget =
    { kind: 'marker'; id: string } | { kind: 'position'; x: number; y: number };

const DEFAULT_MAP_ID = 'alderwood';

export function mapPath(mapId: string): string {
    return mapId === DEFAULT_MAP_ID ? '/' : `/${mapId}`;
}

export function buildMarkerUrl(mapId: string, markerId: string): string {
    const params = new URLSearchParams({ marker: markerId });

    return `${mapPath(mapId)}?${params.toString()}`;
}

export function buildPositionUrl(mapId: string, x: number, y: number): string {
    const params = new URLSearchParams({
        x: String(Math.round(x)),
        y: String(Math.round(y)),
    });

    return `${mapPath(mapId)}?${params.toString()}`;
}

export function parseShareParams(search: string): ShareTarget | null {
    const params = new URLSearchParams(search);
    const markerId = params.get('marker')?.trim();

    if (markerId) return { kind: 'marker', id: markerId };

    const rawX = params.get('x');
    const rawY = params.get('y');

    if (rawX === null || rawY === null) return null;

    const x = Number(rawX);
    const y = Number(rawY);

    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;

    return { kind: 'position', x, y };
}

export function isWithinMapBounds(
    map: MapMetadata,
    x: number,
    y: number
): boolean {
    const [x0, y0, x1, y1] = map.boundsData;

    return (
        x >= Math.min(x0, x1) &&
        x <= Math.max(x0, x1) &&
        y >= Math.min(y0, y1) &&
        y <= Math.max(y0, y1)
    );
}

export function replaceAddressBar(url: string): void {
    window.history.replaceState(null, '', url);
}
