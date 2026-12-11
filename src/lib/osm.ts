import type { Access, Course } from "./types";

/**
 * Turns OpenStreetMap golf courses and hotels (as GeoJSON, made with `osmium export`)
 * into the app's Course objects. See scripts/import-osm.README.md for the full steps.
 */

type Position = [number, number]; // [lng, lat], as GeoJSON stores it

export interface OsmFeature {
  type: "Feature";
  id?: string | number;
  geometry: { type: string; coordinates: unknown } | null;
  properties: Record<string, string | number | undefined>;
}

export interface Hotel {
  name: string;
  lat: number;
  lng: number;
}

export interface Region {
  country: string;
  region: string;
}

/** Collect every [lng, lat] pair in a GeoJSON geometry, at any nesting depth. */
function positions(coords: unknown, out: Position[] = []): Position[] {
  if (Array.isArray(coords) && typeof coords[0] === "number" && typeof coords[1] === "number") {
    out.push([coords[0], coords[1]]);
  } else if (Array.isArray(coords)) {
    for (const c of coords) positions(c, out);
  }
  return out;
}

/** A simple centre point: the middle of the shape's bounding box. Good enough to place a pin. */
export function centre(feature: OsmFeature): { lat: number; lng: number } | null {
  const pts = feature.geometry ? positions(feature.geometry.coordinates) : [];
  if (!pts.length) return null;
  const lngs = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const round = (n: number) => Math.round(n * 1e5) / 1e5;
  return {
    lng: round((Math.min(...lngs) + Math.max(...lngs)) / 2),
    lat: round((Math.min(...lats) + Math.max(...lats)) / 2),
  };
}

/** Distance in km between two points (haversine formula). */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function nearestHotel(
  point: { lat: number; lng: number },
  hotels: Hotel[],
  maxKm = 25,
): { name: string; distanceKm: number } | undefined {
  let best: { name: string; distanceKm: number } | undefined;
  for (const h of hotels) {
    const d = distanceKm(point, h);
    if (d <= maxKm && (!best || d < best.distanceKm)) best = { name: h.name, distanceKm: Math.round(d * 10) / 10 };
  }
  return best;
}

function slug(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function str(v: string | number | undefined): string | undefined {
  const s = v === undefined ? "" : String(v).trim();
  return s || undefined;
}

function int(v: string | number | undefined): number | undefined {
  const n = Number(String(v ?? "").trim());
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

/** "way/123" style id, from either the feature id or osmium's @type/@id properties. */
function osmId(f: OsmFeature): string | undefined {
  const t = str(f.properties["@type"]);
  const i = str(f.properties["@id"]);
  if (t && i) return `${t}/${i}`;
  return str(f.id);
}

/** OSM rarely says who may play, so a missing or unclear tag means "not known yet", not "public". */
function access(tags: OsmFeature["properties"]): Access | undefined {
  const a = str(tags.access)?.toLowerCase();
  if (a === "private" || a === "members" || a === "no") return "members-only";
  if (a === "customers" || a === "permissive" || a === "destination") return "members-guests";
  if (a === "yes" || a === "public") return "public";
  return undefined;
}

/** The operator, unless mappers put an email, web address or phone number there by mistake. */
function clubName(tags: OsmFeature["properties"]): string | undefined {
  const op = str(tags.operator);
  return op && !/@|https?:\/\/|www\./i.test(op) && !/^[+\d\s().-]+$/.test(op) ? op : undefined;
}

/** Holes from "holes"/"golf:holes", or from OSM's usual golf:course=18_hole style. */
function holes(tags: OsmFeature["properties"]): number | undefined {
  return int(tags.holes) ?? int(tags["golf:holes"]) ?? int(str(tags["golf:course"])?.match(/^(\d+)_hole$/)?.[1]);
}

function address(tags: OsmFeature["properties"]): string {
  const street = [str(tags["addr:street"]), str(tags["addr:housenumber"])].filter(Boolean).join(" ");
  const town = [str(tags["addr:postcode"]), str(tags["addr:city"])].filter(Boolean).join(" ");
  return [street, town].filter(Boolean).join(", ");
}

/** Tags that mean this "golf course" isn't one a golfer would book (mini golf, ranges, abandoned). */
function skip(tags: OsmFeature["properties"]): boolean {
  if (str(tags.leisure) !== "golf_course") return true;
  if (str(tags.golf) === "driving_range" || str(tags.golf) === "pitch_and_putt_only") return true;
  if (tags["disused:leisure"] || tags["abandoned:leisure"]) return true;
  return false;
}

export function osmToCourse(f: OsmFeature, where: Region, hotels: Hotel[] = []): Course | null {
  const tags = f.properties;
  const name = str(tags.name);
  const point = centre(f);
  if (!name || !point || skip(tags)) return null;
  const id = osmId(f);
  return {
    id: `${slug(name)}-${slug(id ?? `${point.lat}-${point.lng}`)}`,
    name,
    club: clubName(tags),
    country: where.country,
    region: where.region,
    city: str(tags["addr:city"]) ?? where.region,
    address: address(tags),
    lat: point.lat,
    lng: point.lng,
    holes: holes(tags),
    par: int(tags.par) ?? int(tags["golf:par"]),
    price: null,
    access: access(tags),
    nearestHotel: nearestHotel(point, hotels),
    phone: str(tags.phone) ?? str(tags["contact:phone"]),
    website: str(tags.website) ?? str(tags["contact:website"]),
    source: "openstreetmap",
    osmId: id,
  };
}

export function osmToHotels(features: OsmFeature[]): Hotel[] {
  const out: Hotel[] = [];
  for (const f of features) {
    const name = str(f.properties.name);
    const p = centre(f);
    if (name && p && str(f.properties.tourism) === "hotel") out.push({ name, ...p });
  }
  return out;
}

/** Convert a whole region; drops unnamed/unusable courses and duplicate ids. */
export function importRegion(courses: OsmFeature[], hotelFeatures: OsmFeature[], where: Region): Course[] {
  const hotels = osmToHotels(hotelFeatures);
  const seen = new Set<string>();
  const out: Course[] = [];
  for (const f of courses) {
    const c = osmToCourse(f, where, hotels);
    if (c && !seen.has(c.id)) {
      seen.add(c.id);
      out.push(c);
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, "es"));
}
