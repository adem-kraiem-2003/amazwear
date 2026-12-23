export const SITE_NAME = "RYVO";
export const SITE_DESCRIPTION = "RYVO hoodies. Official online store.";

// The public address of the storefront: link previews, canonical URLs and the sitemap are built from it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
