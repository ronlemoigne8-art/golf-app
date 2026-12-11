import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { holesLabel, priceLabel } from "@/components/CourseCard";
import { getAllCourses, getCourse } from "@/lib/courses";
import { ACCESS_LABELS } from "@/lib/types";

type Params = Promise<{ id: string }>;

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export function generateStaticParams() {
  return getAllCourses().map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const course = getCourse((await params).id);
  return { title: course ? `${course.name}, ${course.city} · Golf Course Finder` : "Course not found" };
}

const UNKNOWN = "Not known yet";

function season(months?: number[]): string {
  if (!months?.length) return UNKNOWN;
  if (months.length === 12) return "All year";
  return months.map((m) => MONTHS[m - 1]).join(", ");
}

export default async function CoursePage({ params }: { params: Params }) {
  const course = getCourse((await params).id);
  if (!course) notFound();

  const d = 0.012; // map box half-size in degrees
  const bbox = [course.lng - d * 1.6, course.lat - d, course.lng + d * 1.6, course.lat + d].join(",");
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${course.lat},${course.lng}`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${course.lat},${course.lng}`;
  const hotels = `https://www.google.com/maps/search/hotels/@${course.lat},${course.lng},14z`;

  return (
    <>
      <Link href="/" className="back">← All courses</Link>
      <div className="detail-head">
        <h1>{course.name}</h1>
        <div className="muted">
          {course.club && <>{course.club} · </>}{course.city}, {course.region}, {course.country}
        </div>
        <div className="badges">
          {course.difficulty && <span className="badge">{course.difficulty}</span>}
          {course.access && <span className={course.access === "public" ? "badge" : "badge warn"}>{ACCESS_LABELS[course.access]}</span>}
          {course.clubRental?.available && <span className="badge">Club rental</span>}
        </div>
        {course.description && <p>{course.description}</p>}
      </div>

      <div className="detail-grid">
        <section className="panel">
          <h2>Map</h2>
          <iframe className="map" src={mapSrc} title={`Map of ${course.name}`} loading="lazy" />
          <div className="links">
            <a className="button" href={directions} target="_blank" rel="noopener noreferrer">Get directions</a>
            <a className="button secondary" href={hotels} target="_blank" rel="noopener noreferrer">Hotels nearby</a>
          </div>
        </section>

        <section className="panel">
          <h2>Course details</h2>
          <dl className="facts">
            <dt>Green fee</dt><dd>{priceLabel(course)}</dd>
            <dt>Access</dt><dd>{course.access ? ACCESS_LABELS[course.access] : UNKNOWN}</dd>
            <dt>Club rental</dt>
            <dd>{!course.clubRental ? UNKNOWN : course.clubRental.available ? `Yes${course.clubRental.price ? `, about ${course.clubRental.price}` : ""}` : "No"}</dd>
            <dt>Holes</dt><dd>{holesLabel(course)}</dd>
            <dt>Season</dt><dd>{season(course.openMonths)}</dd>
            <dt>Address</dt><dd>{course.address || UNKNOWN}</dd>
            <dt>Getting there</dt><dd>{course.howToGetThere ?? UNKNOWN}</dd>
            <dt>Nearest hotel</dt><dd>{course.nearestHotel ? `${course.nearestHotel.name} (${course.nearestHotel.distanceKm} km)` : UNKNOWN}</dd>
            {course.phone && <><dt>Phone</dt><dd>{course.phone}</dd></>}
            {course.website && <><dt>Website</dt><dd><a href={course.website} target="_blank" rel="noopener noreferrer">{course.website.replace(/^https?:\/\//, "")}</a></dd></>}
          </dl>
        </section>

        <section className="panel">
          <h2>Photos</h2>
          <p className="photos-placeholder">Golfers will be able to post photos of this course here (coming in a later phase).</p>
        </section>

        <section className="panel">
          <h2>Open tee times</h2>
          <p className="photos-placeholder">Soon you&apos;ll be able to open a tee time here and let other golfers join.</p>
        </section>
      </div>
    </>
  );
}
