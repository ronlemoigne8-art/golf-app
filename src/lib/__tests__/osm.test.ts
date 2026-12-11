import { describe, expect, it } from "vitest";
import { centre, distanceKm, importRegion, nearestHotel, osmToCourse, type OsmFeature } from "../osm";

const where = { country: "Spain", region: "Comunidad de Madrid" };

function polygon(name: string | undefined, tags: Record<string, string> = {}, id = "1"): OsmFeature {
  return {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [[[-3.70, 40.40], [-3.68, 40.40], [-3.68, 40.42], [-3.70, 40.42], [-3.70, 40.40]]] },
    properties: { "@type": "way", "@id": id, leisure: "golf_course", ...(name ? { name } : {}), ...tags },
  };
}

function point(name: string, lng: number, lat: number, tags: Record<string, string>): OsmFeature {
  return { type: "Feature", geometry: { type: "Point", coordinates: [lng, lat] }, properties: { name, ...tags } };
}

describe("centre", () => {
  it("puts a pin in the middle of a course outline", () => {
    expect(centre(polygon("A"))).toEqual({ lat: 40.41, lng: -3.69 });
  });
  it("returns null without geometry", () => {
    expect(centre({ ...polygon("A"), geometry: null })).toBeNull();
  });
});

describe("distanceKm", () => {
  it("measures Madrid to Toledo at about 67 km", () => {
    expect(distanceKm({ lat: 40.4168, lng: -3.7038 }, { lat: 39.8628, lng: -4.0273 })).toBeCloseTo(67, 0);
  });
});

describe("osmToCourse", () => {
  it("maps OSM tags to a course", () => {
    const c = osmToCourse(
      polygon("Club de Campo Villa de Madrid", {
        "addr:street": "Carretera de Castilla", "addr:housenumber": "2", "addr:postcode": "28040", "addr:city": "Madrid",
        holes: "18", par: "72", website: "https://example.org", phone: "+34 913 57 21 32", operator: "Ayuntamiento de Madrid",
      }, "4242"),
      where,
    )!;
    expect(c).toMatchObject({
      id: "club-de-campo-villa-de-madrid-way-4242",
      name: "Club de Campo Villa de Madrid",
      club: "Ayuntamiento de Madrid",
      city: "Madrid",
      address: "Carretera de Castilla 2, 28040 Madrid",
      holes: 18, par: 72, access: undefined, price: null,
      source: "openstreetmap", osmId: "way/4242",
    });
  });

  it("marks private courses as members only and leaves unknown details empty", () => {
    const c = osmToCourse(polygon("Real Club", { access: "private" }), where)!;
    expect(c.access).toBe("members-only");
    expect(c.holes).toBeUndefined();
    expect(c.clubRental).toBeUndefined();
    expect(c.city).toBe("Comunidad de Madrid");
  });

  it("ignores an operator that is really an email, web address or phone number", () => {
    expect(osmToCourse(polygon("P&P", { operator: "escuela@example.org" }), where)!.club).toBeUndefined();
    expect(osmToCourse(polygon("La Dehesa", { operator: "+34 918157022" }), where)!.club).toBeUndefined();
  });

  it("reads holes from golf:course and only trusts explicit access tags", () => {
    const c = osmToCourse(polygon("Golf Park", { "golf:course": "9_hole", "golf:par": "27", access: "yes" }), where)!;
    expect(c).toMatchObject({ holes: 9, par: 27, access: "public" });
    expect(osmToCourse(polygon("Club de Campo", { "golf:course": "36_hole", "golf:par": "71 + 71" }), where)).toMatchObject({ holes: 36, par: undefined });
  });

  it("skips unnamed courses, driving ranges and closed courses", () => {
    expect(osmToCourse(polygon(undefined), where)).toBeNull();
    expect(osmToCourse(polygon("Range", { golf: "driving_range" }), where)).toBeNull();
    expect(osmToCourse(polygon("Old", { "disused:leisure": "golf_course" }), where)).toBeNull();
  });
});

describe("nearestHotel and importRegion", () => {
  const hotels = [
    point("Hotel Cerca", -3.69, 40.42, { tourism: "hotel" }),
    point("Hotel Lejos", -3.50, 40.50, { tourism: "hotel" }),
    point("Not a hotel", -3.69, 40.41, { tourism: "hostel" }),
  ];

  it("finds the closest hotel within 25 km", () => {
    expect(nearestHotel({ lat: 40.41, lng: -3.69 }, [{ name: "Far", lat: 41.5, lng: -3.69 }])).toBeUndefined();
    const [c] = importRegion([polygon("A")], hotels, where);
    expect(c.nearestHotel).toEqual({ name: "Hotel Cerca", distanceKm: 1.1 });
  });

  it("drops duplicates and sorts by name", () => {
    const out = importRegion([polygon("Zeta", {}, "2"), polygon("Alfa", {}, "3"), polygon("Zeta", {}, "2")], [], where);
    expect(out.map((c) => c.name)).toEqual(["Alfa", "Zeta"]);
  });
});
