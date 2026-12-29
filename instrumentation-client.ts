import { startPageChange } from "@/lib/page-change";

/** Next.js calls it for every link, router.push and Back button. */
export function onRouterTransitionStart(url: string) {
  startPageChange(url);
}
