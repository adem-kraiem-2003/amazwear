const ATTRIBUTE = "data-page-change";

let shownPath: string | undefined;

/** Marks <html> from the tap on a link until its page is on screen: page-transitions.css draws the wait. */
export function startPageChange(url: string) {
  const { pathname } = new URL(url, location.href);
  document.documentElement.toggleAttribute(ATTRIBUTE, pathname !== shownPath);
}

export function endPageChange(path: string) {
  shownPath = path;
  document.documentElement.removeAttribute(ATTRIBUTE);
}
