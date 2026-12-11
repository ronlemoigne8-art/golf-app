export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "Championship";

/** public: anyone can book. members-guests: visitors allowed on some days or with rules. members-only: no public play. */
export type Access = "public" | "members-guests" | "members-only";

/**
 * A golf course. Real courses imported from OpenStreetMap start with only the basics
 * (name, location, address); the optional fields are filled in later by golfers.
 */
export interface Course {
  id: string;
  name: string;
  club?: string;
  country: string;
  region: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  holes?: number;
  par?: number;
  difficulty?: Difficulty;
  /** Green fee range in local currency; null when there is no public price. */
  price: { from: number; to: number; currency: string } | null;
  /** Missing when the source doesn't say whether visitors can play. */
  access?: Access;
  /** Missing when nobody has told us yet. */
  clubRental?: { available: boolean; price?: string };
  /** Months (1-12) the course is normally open. */
  openMonths?: number[];
  howToGetThere?: string;
  nearestHotel?: { name: string; distanceKm: number };
  description?: string;
  phone?: string;
  website?: string;
  /** Where the data came from. Sample courses were typed by hand. */
  source?: "sample" | "openstreetmap";
  /** OpenStreetMap id, e.g. "way/123456", for courses imported from OSM. */
  osmId?: string;
}

export const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced", "Championship"];

export const ACCESS_LABELS: Record<Access, string> = {
  public: "Open to the public",
  "members-guests": "Visitors allowed (with rules)",
  "members-only": "Members only",
};
