import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Golf Course Finder",
  description: "Find golf courses around the world: prices, club rental, access, nearby hotels.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            ⛳ Golf Course Finder
          </Link>
          <span className="tag">working name</span>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          Sample data for development. Prices and details are approximate and not yet verified. Maps and imported course data: <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> (ODbL).
        </footer>
      </body>
    </html>
  );
}
