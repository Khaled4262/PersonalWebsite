// Applies the saved theme (and pixel art mode) before the page paints, so a refresh in light mode
// doesn't flash dark first. A separate file (not inline) because the site's
// Content-Security-Policy only allows scripts from the site itself.
(function () {
  var theme = "dark";
  var pixel = "off";
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") theme = saved;
    if (localStorage.getItem("pixel") === "on") pixel = "on";
  } catch (e) {
    // Storage blocked (private mode, etc.): keep the defaults.
  }
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-pixel", pixel);
})();
