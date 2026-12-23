/**
 * Runs before first paint and sets html[data-film]: "scrub" plays the scroll film, "static" shows its still
 * under reduced motion, data saving or a 2G connection. ?film=1 forces the film.
 */
export const FILM_BOOT_SCRIPT = `(function () {
  var mode = "scrub";
  try {
    var forced = /[?&]film=1(&|$)/.test(window.location.search);
    var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var connection = window.navigator && window.navigator.connection;
    var saveData = !!(connection && connection.saveData);
    var slow = !!(connection && /2g$/.test(connection.effectiveType || ""));
    if (!forced && (reduced || saveData || slow)) mode = "static";
  } catch (e) {
    mode = "static";
  }
  document.documentElement.setAttribute("data-film", mode);
})();`;
