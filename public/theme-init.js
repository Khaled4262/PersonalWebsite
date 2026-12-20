// Applies the saved theme before the page paints, so a refresh in light mode
// doesn't flash dark first. A separate file (not inline) because the site's
// Content-Security-Policy only allows scripts from the site itself.
(function () {
  var theme = "dark";
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch (e) {
    // Storage blocked (private mode, etc.): keep the default.
  }
  document.documentElement.setAttribute("data-theme", theme);
})();
