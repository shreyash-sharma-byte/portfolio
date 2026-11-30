/* Theme preference: dark is the default; the header switch changes it and
   stores the choice. The inline head script applies the stored choice before
   the stylesheet paints, so there is no flash. Without this file the site is
   dark, the switch is hidden, and nothing else changes. */
(function () {
  "use strict";

  var root = document.documentElement;
  var button = document.querySelector("[data-theme-toggle]");
  if (!button) return;

  var meta = document.querySelector('meta[name="theme-color"]');

  function current() {
    return root.dataset.theme === "light" ? "light" : "dark";
  }

  function sync() {
    var active = current();
    var next = active === "light" ? "dark" : "light";
    button.setAttribute("aria-label", "Switch to " + next + " mode");
    button.setAttribute("title", "Switch to " + next + " mode");
  }

  button.addEventListener("click", function () {
    var next = current() === "light" ? "dark" : "light";
    if (next === "light") {
      root.dataset.theme = "light";
    } else {
      delete root.dataset.theme;
    }
    try {
      localStorage.setItem("theme", next);
    } catch (e) {
      /* private mode or a blocked store: the switch still works this session */
    }
    if (meta) {
      meta.setAttribute("content", next === "light" ? "#f2f3ed" : "#070c0e");
    }
    sync();
  });

  sync();
})();
