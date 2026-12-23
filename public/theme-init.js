// Applies the saved theme and page style before the page paints, so a refresh
// doesn't flash the default look first. A separate file (not inline) because
// the site's Content-Security-Policy only allows scripts from the site itself.
(function () {
  var STYLES = ["neo", "blueprint"]; // ids from PAGE_STYLES in PersonalWebsite.jsx
  var theme = "dark";
  var style = "default";
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") theme = saved;
    var savedStyle = localStorage.getItem("style");
    if (STYLES.indexOf(savedStyle) !== -1) style = savedStyle;
  } catch {
    // Storage blocked (private mode, etc.): keep the defaults.
  }
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-style", style);
})();
