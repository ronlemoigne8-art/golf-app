# Golf Course Finder (working name)

A website to find golf courses around the world: green fees, club rental, access rules, how to get there and the nearest hotel. Later phases add golfer profiles, open tee times that others can join, and course photos.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # filter logic tests
```

## Where things are

- `data/courses-madrid.json`: real courses in the Comunidad de Madrid, imported from OpenStreetMap (see `scripts/import-osm.README.md`)
- `data/courses-sample.json`: 25 hand-entered sample courses, used by the tests
- `src/lib/courses.ts`: search and filter logic
- `src/app/page.tsx`: search page; filters live in the URL so results can be shared
- `src/app/courses/[id]/page.tsx`: course page

## Roadmap

1. Course directory (this)
2. Accounts and profiles (Supabase Auth)
3. Open tee times with join rules (age, handicap, level)
4. Course photos
5. Live tee-time prices through a booking partner API
