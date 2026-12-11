# Importing real courses from OpenStreetMap

Data: © OpenStreetMap contributors, ODbL 1.0. Every page that shows it must credit OpenStreetMap (the site footer does).

1. Download a region file from Geofabrik, for example Madrid:
   https://download.geofabrik.de/europe/spain/madrid-latest.osm.pbf (about 80 MB, updated daily)
2. Install osmium-tool (`brew install osmium-tool` or `apt install osmium-tool`).
3. Keep only golf courses and hotels, then export them as GeoJSON with their OSM type and id:
   ```sh
   osmium tags-filter madrid-latest.osm.pbf nwr/leisure=golf_course -o golf.osm.pbf
   osmium tags-filter madrid-latest.osm.pbf nwr/tourism=hotel -o hotels.osm.pbf
   osmium export golf.osm.pbf -a type,id -f geojson -o golf.geojson
   osmium export hotels.osm.pbf -a type,id -f geojson -o hotels.geojson
   ```
4. Convert them into the app's format:
   ```sh
   node --experimental-strip-types scripts/import-osm.mts golf.geojson hotels.geojson data/courses-madrid.json "Spain" "Comunidad de Madrid"
   ```
5. Check the list by hand before it goes live: remove anything that isn't a real course, fix names.

Courses without a name, driving ranges and closed courses are skipped. Price, difficulty, club rental and season stay empty ("Not known yet") until golfers add them.
