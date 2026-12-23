export type SceneLayer = { alpha: number; path: string; evenOdd?: boolean };

export type PlaceScene = {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  credit: string;
  scene: SceneLayer[];
  landmark: SceneLayer[];
};

export type Vec3 = [number, number, number];

const RAD = Math.PI / 180;
const RIM_STEP = 0.035;

export function unit(latitude: number, longitude: number): Vec3 {
  const lat = latitude * RAD;
  const lon = longitude * RAD;
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
}

export function wrapDegrees(degrees: number): number {
  const wrapped = degrees % 360;
  if (wrapped > 180) return wrapped - 360;
  return wrapped <= -180 ? wrapped + 360 : wrapped;
}

export function wrapRadians(radians: number): number {
  return radians - 2 * Math.PI * Math.round(radians / (2 * Math.PI));
}

// Orthographic view from above a point: x to the right, y up, depth towards the viewer.
export function projection(latitude: number, longitude: number) {
  const sinLat = Math.sin(latitude * RAD);
  const cosLat = Math.cos(latitude * RAD);
  const sinLon = Math.sin(longitude * RAD);
  const cosLon = Math.cos(longitude * RAD);
  return ([x, y, z]: Vec3): Vec3 => {
    const along = x * cosLon + y * sinLon;
    return [y * cosLon - x * sinLon, cosLat * z - sinLat * along, sinLat * z + cosLat * along];
  };
}

const UPRIGHT_RADIUS = 0.35;
const OUTWARD_RADIUS = 0.7;

// Clockwise from up. Upright around the middle of the globe, easing to point away from its centre towards the rim.
export function outwardAngle(x: number, y: number): number {
  const distance = Math.hypot(x, y);
  if (distance <= UPRIGHT_RADIUS) return 0;
  const t = Math.min(1, (distance - UPRIGHT_RADIUS) / (OUTWARD_RADIUS - UPRIGHT_RADIUS));
  const outward = t * t * (3 - 2 * t);
  return Math.atan2((x / distance) * outward, (y / distance) * outward + 1 - outward);
}

export type Project = ReturnType<typeof projection>;

export type LandRing = { coordinates: [number, number][]; points: Vec3[] };

export function parseLand(csv: string): LandRing[] {
  return csv
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const coordinates = line.trim().split(" ").map((pair) => pair.split(",").map(Number) as [number, number]);
      return { coordinates, points: coordinates.map(([lon, lat]) => unit(lat, lon)) };
    });
}

function contains(ring: LandRing, latitude: number, longitude: number): boolean {
  const points = ring.coordinates;
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [lonA, latA] = points[i];
    const [lonB, latB] = points[j];
    if (latA > latitude !== latB > latitude && longitude < lonA + ((latitude - latA) / (latB - latA)) * (lonB - lonA)) {
      inside = !inside;
    }
  }
  return inside;
}

// For an even-odd fill. Points behind the globe slide out to its rim, which turns the fill inside out when the ring
// also covers the spot opposite the viewer; adding the whole disc flips it back.
export function traceLand(
  path: CanvasRenderingContext2D,
  land: LandRing[],
  project: Project,
  view: { latitude: number; longitude: number },
  cx: number,
  cy: number,
  radius: number,
) {
  path.beginPath();
  for (const ring of land) {
    const points = ring.points.map(project);
    if (!points.some((p) => p[2] >= 0)) continue;
    let rim: number | null = null;
    let first = true;
    const to = (x: number, y: number) => {
      if (first) path.moveTo(cx + x * radius, cy - y * radius);
      else path.lineTo(cx + x * radius, cy - y * radius);
      first = false;
    };
    for (let i = 0; i <= points.length; i++) {
      const [x, y, depth] = points[i % points.length];
      if (depth >= 0) {
        to(x, y);
        rim = null;
        continue;
      }
      const angle = Math.atan2(y, x);
      if (rim !== null) {
        const delta = wrapRadians(angle - rim);
        const steps = Math.floor(Math.abs(delta) / RIM_STEP);
        for (let s = 1; s <= steps; s++) {
          const between: number = rim + (delta * s) / (steps + 1);
          to(Math.cos(between), Math.sin(between));
        }
      }
      to(Math.cos(angle), Math.sin(angle));
      rim = angle;
    }
    path.closePath();
    if (points.some((p) => p[2] < 0) && contains(ring, -view.latitude, wrapDegrees(view.longitude + 180))) {
      path.moveTo(cx + radius, cy);
      path.arc(cx, cy, radius, 0, Math.PI * 2);
      path.closePath();
    }
  }
}
