/**
 * Geofence helpers for SG + Peninsular Malaysia.
 * Polygons are coarse bounding shapes — sufficient for MVP geofence; swap to
 * official admin boundaries (e.g. data.gov.sg / data.gov.my GeoJSON) in prod.
 */
import type { LatLng } from '../dto.js';
import { Country } from '../status.js';

const SG_POLYGON: [number, number][] = [
  [103.6, 1.16],
  [104.1, 1.16],
  [104.1, 1.48],
  [103.6, 1.48],
  [103.6, 1.16],
];

const MY_PENINSULAR_POLYGON: [number, number][] = [
  [99.6, 1.2],
  [104.6, 1.2],
  [104.6, 6.8],
  [99.6, 6.8],
  [99.6, 1.2],
];

const MY_BORNEO_POLYGON: [number, number][] = [
  [109.5, 0.85],
  [119.4, 0.85],
  [119.4, 7.4],
  [109.5, 7.4],
  [109.5, 0.85],
];

export const SG_GEOJSON = polygonFeature(SG_POLYGON, { country: Country.SG });
export const MY_GEOJSON = {
  type: 'FeatureCollection' as const,
  features: [
    polygonFeature(MY_PENINSULAR_POLYGON, { country: Country.MY, region: 'Peninsular' }),
    polygonFeature(MY_BORNEO_POLYGON, { country: Country.MY, region: 'Borneo' }),
  ],
};

export const SG_MY_BOUNDS: [[number, number], [number, number]] = [
  [0.5, 99.0],
  [7.5, 120.0],
];

function polygonFeature(coords: [number, number][], properties: Record<string, unknown>) {
  return {
    type: 'Feature' as const,
    properties,
    geometry: {
      type: 'Polygon' as const,
      coordinates: [coords],
    },
  };
}

/** Ray-casting point-in-polygon for [lng, lat] coords. */
function pointInPolygon(point: [number, number], polygon: [number, number][]): boolean {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const pi = polygon[i];
    const pj = polygon[j];
    if (!pi || !pj) continue;
    const [xi, yi] = pi;
    const [xj, yj] = pj;
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isInSgMy(point: LatLng): { inside: boolean; country: Country | null } {
  const p: [number, number] = [point.lng, point.lat];
  if (pointInPolygon(p, SG_POLYGON)) return { inside: true, country: Country.SG };
  if (pointInPolygon(p, MY_PENINSULAR_POLYGON) || pointInPolygon(p, MY_BORNEO_POLYGON)) {
    return { inside: true, country: Country.MY };
  }
  return { inside: false, country: null };
}

const EARTH_KM = 6371;
export function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}

/** Linearly interpolate point along a multi-segment polyline by fraction [0,1]. */
export function pointAlong(path: LatLng[], fraction: number): LatLng {
  if (path.length === 0) return { lat: 0, lng: 0 };
  if (path.length === 1) return path[0]!;
  const f = Math.max(0, Math.min(1, fraction));
  const lengths = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const seg = haversineKm(path[i - 1]!, path[i]!);
    lengths.push(seg);
    total += seg;
  }
  if (total === 0) return path[0]!;
  let target = total * f;
  for (let i = 0; i < lengths.length; i++) {
    const seg = lengths[i]!;
    if (target <= seg) {
      const t = seg === 0 ? 0 : target / seg;
      const a = path[i]!;
      const b = path[i + 1]!;
      return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
    }
    target -= seg;
  }
  return path[path.length - 1]!;
}
