export const INTRO_SEEN_KEY = "ryvo-intro-seen";

/** The intro opens the site's first page, the film. */
export const INTRO_PATHS: readonly string[] = ["/"];

export const INTRO_BOOT_SCRIPT = `(function () {
  var html = document.documentElement;
  var play = false;
  try {
    var loc = window.location;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (${JSON.stringify(INTRO_PATHS)}.indexOf(loc.pathname) !== -1 && !reduced && document.visibilityState === "visible") {
      var forced = /[?&]intro=1(&|$)/.test(loc.search);
      var seen = false;
      try {
        seen = window.sessionStorage.getItem("${INTRO_SEEN_KEY}") === "1";
        window.sessionStorage.setItem("${INTRO_SEEN_KEY}", "1");
      } catch (e) {
        seen = true;
      }
      play = forced || !seen;
    }
  } catch (e) {}
  html.setAttribute("data-intro", play ? "play" : "skip");
})();`;
