import Link from "next/link";
import CourseCard from "@/components/CourseCard";
import FilterForm from "@/components/FilterForm";
import { PRICE_BANDS, cities, countries, filterCourses, getAllCourses, parseFilters, priceFromUsd } from "@/lib/courses";
import { DIFFICULTIES } from "@/lib/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const all = getAllCourses();
  const results = filterCourses(all, filters).sort(
    (a, b) => (priceFromUsd(a) ?? Infinity) - (priceFromUsd(b) ?? Infinity),
  );

  const values: Record<string, string> = {};
  for (const [k, v] of Object.entries(filters)) {
    if (v === undefined || v === false) continue;
    values[k] = v === true ? "1" : String(v);
  }
  const hasFilters = Object.keys(values).length > 0;

  return (
    <>
      <h1>Find a golf course anywhere in the world</h1>
      <p className="muted">Compare green fees, club rental, access rules and nearby hotels.</p>

      <FilterForm
        values={values}
        countries={countries(all)}
        cities={cities(all, filters.country)}
        difficulties={DIFFICULTIES}
        priceBands={PRICE_BANDS.map((b) => ({ value: b.id, label: b.label }))}
      />

      <div className="results-bar">
        <strong>
          {results.length} {results.length === 1 ? "course" : "courses"}
        </strong>
        {hasFilters && <Link href="/">Clear filters</Link>}
      </div>

      {results.length ? (
        <div className="grid">
          {results.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <p>No courses match these filters.</p>
          <p className="muted">Try a different city or remove a filter.</p>
        </div>
      )}
    </>
  );
}
