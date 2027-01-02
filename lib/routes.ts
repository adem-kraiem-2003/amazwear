/** The site opens on the film; the home page of the brand comes right after it. */
export const FILM_PATH = "/";
export const HOME_PATH = "/home";
export const COLLECTION_PATH = "/collection";
export const ORDER_CONFIRMED_PATH = "/order-confirmed";

/** The collection, open on one category of the back-office. */
export function collectionPath(category?: string): string {
  return category ? `${COLLECTION_PATH}?category=${encodeURIComponent(category)}` : COLLECTION_PATH;
}

/** The ways into the shop a menu offers: the whole collection, then each category. */
export function shopLinks(categories: readonly { id: string; name: string }[]): { href: string; label: string }[] {
  return [{ href: COLLECTION_PATH, label: "Shop all" }, ...categories.map(({ id, name }) => ({ href: collectionPath(id), label: name }))];
}
