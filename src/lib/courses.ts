// Real courses imported from OpenStreetMap (see scripts/import-osm.README.md).
// data/courses-sample.json keeps the 25 hand-typed courses for tests.
import data from "../../data/courses-madrid.json";
import { toUsd } from "./money";
import type { Access, Course, Difficulty } from "./types";

const courses = data as Course[];

export const PRICE_BANDS = [
  { id: "under-75", label: "Under $75", min: 0, max: 75 },
  { id: "75-200", label: "$75–$200", min: 75, max: 200 },
  { id: "200-400", label: "$200–$400", min: 200, max: 400 },
  { id: "400-plus", label: "$400+", min: 400, max: Infinity },
] as const;

export interface CourseFilters {
  q?: string;
  country?: string;
  city?: string;
  difficulty?: Difficulty;
  price?: string;
  /** "no" = only courses you can play without a membership. */
  membership?: "no" | "yes";
  rental?: boolean;
  /** Month number (1-12) the course must be open. */
  month?: number;
}

export function getAllCourses(): Course[] {
  return courses;
}

export function getCourse(id: string): Course | undefined {
  return courses.find((c) => c.id === id);
}

/** Lowest green fee in USD, or null when the course has no public price. */
export function priceFromUsd(course: Course): number | null {
  return course.price ? toUsd(course.price.from, course.price.currency) : null;
}

function normalize(s: string): string {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function needsMembership(access?: Access): boolean {
  return access === "members-only";
}

export function filterCourses(all: Course[], f: CourseFilters): Course[] {
  const terms = f.q ? normalize(f.q).split(/\s+/).filter(Boolean) : [];
  const band = PRICE_BANDS.find((b) => b.id === f.price);

  return all.filter((c) => {
    if (terms.length) {
      const haystack = normalize([c.name, c.club ?? "", c.city, c.region, c.country].join(" "));
      if (!terms.every((t) => haystack.includes(t))) return false;
    }
    if (f.country && c.country !== f.country) return false;
    if (f.city && c.city !== f.city) return false;
    if (f.difficulty && c.difficulty !== f.difficulty) return false;
    if (band) {
      const usd = priceFromUsd(c);
      if (usd === null || usd < band.min || usd >= band.max) return false;
    }
    if (f.membership === "no" && needsMembership(c.access)) return false;
    if (f.membership === "yes" && !needsMembership(c.access)) return false;
    if (f.rental && !c.clubRental?.available) return false;
    if (f.month && !c.openMonths?.includes(f.month)) return false;
    return true;
  });
}

export function countries(all: Course[]): string[] {
  return [...new Set(all.map((c) => c.country))].sort();
}

/** Cities, limited to one country when given. */
export function cities(all: Course[], country?: string): string[] {
  return [...new Set(all.filter((c) => !country || c.country === country).map((c) => c.city))].sort();
}

const DIFFICULTY_VALUES: Difficulty[] = ["Beginner", "Intermediate", "Advanced", "Championship"];

/** Turn URL search params into validated filters. Unknown values are ignored. */
export function parseFilters(params: Record<string, string | string[] | undefined>): CourseFilters {
  const get = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
  };
  const month = Number(get("month"));
  const difficulty = get("difficulty") as Difficulty | undefined;
  const membership = get("membership");
  return {
    q: get("q"),
    country: get("country"),
    city: get("city"),
    difficulty: difficulty && DIFFICULTY_VALUES.includes(difficulty) ? difficulty : undefined,
    price: PRICE_BANDS.some((b) => b.id === get("price")) ? get("price") : undefined,
    membership: membership === "no" || membership === "yes" ? membership : undefined,
    rental: get("rental") === "1",
    month: Number.isInteger(month) && month >= 1 && month <= 12 ? month : undefined,
  };
}
