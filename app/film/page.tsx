import { ViewTransition } from "react";
import type { Metadata } from "next";
import DesktopFilm from "@/components/film/DesktopFilm";
import MobileFilm from "@/components/film/MobileFilm";
import HomeReady from "@/components/intro/HomeReady";
import { FILM_PATH } from "@/lib/routes";

export const metadata: Metadata = {
  alternates: { canonical: FILM_PATH },
  title: "36°, the film",
  description: "A short RYVO film: the black Arches hoodie, cut at 36°.",
};

// The film is full screen, with no header; "Skip film" and the closing card lead to the collection.
export default function FilmPage() {
  return (
    <ViewTransition exit="film-exit" default="none">
      <main>
        <div className="block lg:hidden">
          <MobileFilm />
        </div>
        <div className="hidden lg:block">
          <DesktopFilm />
        </div>
        <HomeReady />
      </main>
    </ViewTransition>
  );
}
