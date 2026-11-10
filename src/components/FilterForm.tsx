"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";

interface Option { value: string; label: string }

interface Props {
  values: Record<string, string>;
  countries: string[];
  cities: string[];
  difficulties: string[];
  priceBands: Option[];
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

/** A plain GET form, so it works without JavaScript; with JS it also applies filters as soon as they change. */
export default function FilterForm({ values, countries, cities, difficulties, priceBands }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);

  function apply(changed?: string) {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    // A city from another country makes no sense once the country changes.
    if (changed === "country") data.delete("city");
    const params = new URLSearchParams();
    for (const [k, v] of data.entries()) if (typeof v === "string" && v.trim()) params.set(k, v.trim());
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const select = (name: string, label: string, options: Option[], anyLabel: string) => (
    <label>
      {label}
      <select name={name} defaultValue={values[name] ?? ""} onChange={() => apply(name)}>
        <option value="">{anyLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );

  const asOptions = (xs: string[]) => xs.map((x) => ({ value: x, label: x }));

  return (
    <form
      ref={formRef}
      method="get"
      onSubmit={(e) => { e.preventDefault(); apply(); }}
      // Remount when the URL changes so the inputs show the current filters.
      key={JSON.stringify(values)}
    >
      <div className="search-row">
        <input
          type="search"
          name="q"
          placeholder="Search a course, club, city or country"
          defaultValue={values.q ?? ""}
          aria-label="Search courses"
        />
        <button type="submit">Search</button>
      </div>
      <div className="filters">
        {select("country", "Country", asOptions(countries), "Any country")}
        {select("city", "City", asOptions(cities), "Any city")}
        {select("difficulty", "Difficulty", asOptions(difficulties), "Any level")}
        {select("price", "Green fee (USD)", priceBands, "Any price")}
        {select("membership", "Membership", [
          { value: "no", label: "No membership needed" },
          { value: "yes", label: "Members only" },
        ], "Any")}
        {select("month", "Open in", MONTHS.map((m, i) => ({ value: String(i + 1), label: m })), "Any month")}
        <label className="check">
          <input type="checkbox" name="rental" value="1" defaultChecked={values.rental === "1"} onChange={() => apply()} />
          Club rental
        </label>
      </div>
    </form>
  );
}
