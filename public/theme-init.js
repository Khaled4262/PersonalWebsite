// Applies the saved theme and page style before the page paints, so a refresh
// doesn't flash the wrong look first. A separate file (not inline) because the
// site's Content-Security-Policy only allows scripts from the site itself.
//
// The 50/50 split: a visitor with no saved page style gets one of STYLES at
// random, each equally likely, and it is saved right away so they keep seeing
// the same one. The buttons on the identity card's back change it.
(function () {
  var STYLES = ["original", "neo"]; // ids from PAGE_STYLES in PersonalWebsite.jsx
  var theme = "dark";
  var style = STYLES[Math.floor(Math.random() * STYLES.length)];
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") theme = saved;
    var savedStyle = localStorage.getItem("style");
    if (STYLES.indexOf(savedStyle) !== -1) style = savedStyle;
    else localStorage.setItem("style", style);
  } catch {
    // Storage blocked (private mode, etc.): dark, and a new random style each visit.
  }
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-style", style);
})();
