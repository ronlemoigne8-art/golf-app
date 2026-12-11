import { describe, expect, it } from "vitest";
import sample from "../../../data/courses-sample.json";
import { cities, filterCourses, getAllCourses, parseFilters, priceFromUsd } from "../courses";
import type { Course } from "../types";

const all = sample as Course[];
const ids = (f: Parameters<typeof filterCourses>[1]) => filterCourses(all, f).map((c) => c.id);

describe("filterCourses", () => {
  it("returns everything with no filters", () => {
    expect(filterCourses(all, {})).toHaveLength(all.length);
  });

  it("searches name, city and country, ignoring case and accents", () => {
    expect(ids({ q: "st andrews" })).toEqual(["old-course-st-andrews"]);
    expect(ids({ q: "ILE-DE-FRANCE" })).toEqual(["le-golf-national-albatros"]);
    expect(ids({ q: "valderrama spain" })).toEqual(["valderrama"]);
  });

  it("filters by country and city", () => {
    const uk = filterCourses(all, { country: "United Kingdom" });
    expect(uk.every((c) => c.country === "United Kingdom")).toBe(true);
    expect(ids({ country: "United States", city: "San Diego" })).toEqual(["torrey-pines-south"]);
  });

  it("filters by price band in USD and leaves out courses with no public price", () => {
    const cheap = filterCourses(all, { price: "under-75" });
    expect(cheap.map((c) => c.id).sort()).toEqual(["fancourt-outeniqua", "lincoln-park-sf", "richmond-park"]);
    expect(ids({ price: "400-plus" })).not.toContain("augusta-national");
    for (const c of filterCourses(all, { price: "200-400" })) {
      const usd = priceFromUsd(c)!;
      expect(usd).toBeGreaterThanOrEqual(200);
      expect(usd).toBeLessThan(400);
    }
  });

  it("filters by membership", () => {
    expect(ids({ membership: "yes" })).toEqual(["augusta-national"]);
    expect(ids({ membership: "no" })).not.toContain("augusta-national");
  });

  it("filters by club rental and open month", () => {
    expect(ids({ rental: true })).not.toContain("bethpage-black");
    const january = ids({ month: 1 });
    expect(january).not.toContain("cabot-cliffs");
    expect(january).toContain("old-course-st-andrews");
  });
});

describe("parseFilters", () => {
  it("keeps valid values and drops unknown ones", () => {
    expect(
      parseFilters({ q: " pebble ", difficulty: "Hard", price: "cheap", month: "13", membership: "no", rental: "1" }),
    ).toEqual({ q: "pebble", country: undefined, city: undefined, difficulty: undefined, price: undefined, membership: "no", rental: true, month: undefined });
  });
});

describe("cities", () => {
  it("limits cities to the chosen country", () => {
    expect(cities(all, "Canada")).toEqual(["Banff", "Inverness"]);
  });
});

describe("getAllCourses", () => {
  it("serves the imported Madrid courses, all credited to OpenStreetMap", () => {
    const real = getAllCourses();
    expect(real.length).toBeGreaterThan(30);
    expect(real.every((c) => c.source === "openstreetmap" && c.country === "Spain")).toBe(true);
    expect(new Set(real.map((c) => c.id)).size).toBe(real.length);
  });

  it("keeps courses with unknown access when filtering for no membership", () => {
    const real = getAllCourses();
    const open = filterCourses(real, { membership: "no" });
    expect(open.length).toBe(real.filter((c) => c.access !== "members-only").length);
  });
});
