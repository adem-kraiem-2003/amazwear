/**
 * Runs before first paint. html[data-sky] is "day" or "night" in Tunisia, so the plaza never flashes in the wrong colours.
 * html[data-plaza] is "live", or "still" under reduced motion, data saving or a 2G connection. ?plaza=live forces it, and
 * ?hour=21 opens the plaza at another hour.
 */
export const PLAZA_BOOT_SCRIPT = `(function () {
  var html = document.documentElement;
  var mode = "live";
  var hour = (new Date().getUTCHours() + 1) % 24;
  try {
    var asked = /[?&]hour=(\\d{1,2})(?:[.&]|$)/.exec(window.location.search);
    if (asked && Number(asked[1]) < 24) hour = Number(asked[1]);
    var forced = /[?&]plaza=(live|still)(?:&|$)/.exec(window.location.search);
    var connection = window.navigator && window.navigator.connection;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var slow = !!connection && (connection.saveData || /2g$/.test(connection.effectiveType || ""));
    if (forced) mode = forced[1];
    else if (reduced || slow) mode = "still";
  } catch (e) {
    mode = "still";
  }
  html.setAttribute("data-plaza", mode);
  html.setAttribute("data-sky", hour < 6 || hour >= 18 ? "night" : "day");
})();`;
