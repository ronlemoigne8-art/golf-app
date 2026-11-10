import Link from "next/link";
import { formatMoney, toUsd } from "@/lib/money";
import { ACCESS_LABELS, type Course } from "@/lib/types";

export function priceLabel(c: Course): string {
  if (!c.price) return "No public price";
  const { from, to, currency } = c.price;
  const local = from === to ? formatMoney(from, currency) : `${formatMoney(from, currency)} – ${formatMoney(to, currency)}`;
  if (currency === "USD") return local;
  // Rounded to the nearest $5 so the approximation doesn't look exact.
  const usd = (n: number) => Math.round(toUsd(n, currency) / 5) * 5;
  return `${local} (≈ $${usd(from)}–$${usd(to)})`;
}

export default function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.id}`} className="card">
      <h2>{course.name}</h2>
      <div className="where">
        {course.club !== course.name && <>{course.club} · </>}
        {course.city}, {course.country}
      </div>
      <div className="price">{priceLabel(course)}</div>
      <div className="badges">
        <span className="badge">{course.difficulty}</span>
        <span className="badge">{course.holes} holes · par {course.par}</span>
        <span className={course.access === "public" ? "badge" : "badge warn"}>{ACCESS_LABELS[course.access]}</span>
        {course.clubRental.available && <span className="badge">Club rental</span>}
      </div>
    </Link>
  );
}
