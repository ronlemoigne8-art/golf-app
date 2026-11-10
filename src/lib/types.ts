export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "Championship";

/** public: anyone can book. members-guests: visitors allowed on some days or with rules. members-only: no public play. */
export type Access = "public" | "members-guests" | "members-only";

export interface Course {
  id: string;
  name: string;
  club: string;
  country: string;
  region: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  holes: number;
  par: number;
  difficulty: Difficulty;
  /** Green fee range in local currency; null when there is no public price. */
  price: { from: number; to: number; currency: string } | null;
  access: Access;
  clubRental: { available: boolean; price?: string };
  /** Months (1-12) the course is normally open. */
  openMonths: number[];
  howToGetThere: string;
  nearestHotel: { name: string; distanceKm: number };
  description: string;
}

export const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced", "Championship"];

export const ACCESS_LABELS: Record<Access, string> = {
  public: "Open to the public",
  "members-guests": "Visitors allowed (with rules)",
  "members-only": "Members only",
};
