/* Theme preference: dark is the default; the header toggle switches to the
   light Register and stores the choice. The inline head script applies the
   stored choice before the stylesheet paints, so there is no flash. */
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
    if (meta) {
      meta.setAttribute("content", active === "light" ? "#f1e9da" : "#0b0e0d");
    }
  }

  button.addEventListener("click", function () {
    var next = current() === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch (e) {
      /* private mode or a blocked store: the toggle still works this session */
    }
    sync();
  });

  sync();
})();
