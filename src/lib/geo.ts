type Point = { lat: number; lng: number };

/** Distance in metres between two points (haversine). */
export function metresBetween(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

const LAT_STEP = 1 / 111; // about 1 km
const LNG_STEP = 1 / 100.7; // about 1 km at Karachi's latitude

/** Corners of the 1 km cell a point falls in. */
export function cellOf(p: Point): [[number, number], [number, number]] {
  const south = Math.floor(p.lat / LAT_STEP) * LAT_STEP;
  const west = Math.floor(p.lng / LNG_STEP) * LNG_STEP;
  return [[south, west], [south + LAT_STEP, west + LNG_STEP]];
}
