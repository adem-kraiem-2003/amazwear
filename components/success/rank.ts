import type { CSSProperties } from "react";

/** The place of an element in the order in which the page is uncovered: see success.css. */
export const rank = (place: number) => ({ "--rank": place }) as CSSProperties;
