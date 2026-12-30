import Link from "next/link";
import type { PlazaFormat } from "@/components/plaza/shots";
import { COLLECTION_PATH, FILM_PATH } from "@/lib/routes";
import "./home.css";

const LINKS = [
  { href: COLLECTION_PATH, label: "Collection" },
  { href: FILM_PATH, label: "The film" },
];

export default function HomeFooter({ format }: { format: PlazaFormat }) {
  return (
    <footer className={`home-footer home-footer--${format}`}>
      <p>Delivered to every governorate of Tunisia. You pay when it arrives.</p>
      <nav aria-label="Footer" className="flex gap-6">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} className="hit-44 underline-offset-4 hover:underline">
            {label}
          </Link>
        ))}
      </nav>
      <p>&copy; {new Date().getFullYear()} RYVO</p>
    </footer>
  );
}
