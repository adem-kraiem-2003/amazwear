export const HOME_PATH = "/";
export const COLLECTION_PATH = "/collection";
export const FILM_PATH = "/film";
export const ORDER_CONFIRMED_PATH = "/order-confirmed";

/** The collection, open on one category of the back-office. */
export function collectionPath(category?: string): string {
  return category ? `${COLLECTION_PATH}?category=${encodeURIComponent(category)}` : COLLECTION_PATH;
}
