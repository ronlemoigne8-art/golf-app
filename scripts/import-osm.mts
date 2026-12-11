// Usage: node --experimental-strip-types scripts/import-osm.mts <golf.geojson> <hotels.geojson> <out.json> "<Country>" "<Region>"
// Steps to make the two GeoJSON files are in scripts/import-osm.README.md.
import { readFileSync, writeFileSync } from "node:fs";
import { importRegion, type OsmFeature } from "../src/lib/osm.ts";

const [golfPath, hotelPath, outPath, country, region] = process.argv.slice(2);
if (!golfPath || !hotelPath || !outPath || !country || !region) {
  console.error('Usage: node --experimental-strip-types scripts/import-osm.mts golf.geojson hotels.geojson out.json "Spain" "Comunidad de Madrid"');
  process.exit(1);
}

const read = (p: string): OsmFeature[] => JSON.parse(readFileSync(p, "utf8")).features ?? [];
const golf = read(golfPath);
const courses = importRegion(golf, read(hotelPath), { country, region });
writeFileSync(outPath, JSON.stringify(courses, null, 2) + "\n");

const n = (pred: (c: (typeof courses)[number]) => unknown) => courses.filter(pred).length;
console.log(`${golf.length} OSM golf features -> ${courses.length} courses written to ${outPath}`);
console.log(`with address: ${n((c) => c.address)}, holes: ${n((c) => c.holes)}, website: ${n((c) => c.website)}, hotel within 25 km: ${n((c) => c.nearestHotel)}`);
