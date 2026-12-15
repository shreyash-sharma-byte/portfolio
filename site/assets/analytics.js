/* The dashboard knows who landed on each page from Umami's automatic pageview.
   This file records the actions and attention the default tracker cannot see:
   link clicks, project cards, and sections that actually entered the viewport.
   It is loaded after script.js; if the tracker is blocked, window.umami is
   absent and every call here is a silent no-op. */
(function () {
  "use strict";

  var trackerScript = document.querySelector("script[data-website-id]");
  if (!trackerScript) return;

  var domains = (trackerScript.getAttribute("data-domains") || "")
    .split(",")
    .map(function (d) { return d.trim().toLowerCase(); })
    .filter(Boolean);
  if (domains.length && domains.indexOf((location.hostname || "").toLowerCase()) === -1) {
    return;
  }
  if (
    trackerScript.getAttribute("data-do-not-track") === "true" &&
    (navigator.doNotTrack === "1" || window.doNotTrack === "1")
  ) {
    return;
  }

  function pageSlug() {
    var path = location.pathname;
    if (/\/$/.test(path) || /\/index\.html$/.test(path)) return "home";
    var last = path.split("/").pop() || "";
    return last.replace(/\.html?$/i, "") || "home";
  }

  function compact(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }

  function slugFromHref(href) {
    if (!href) return "";
    try {
      var path = new URL(href, location.href).pathname;
      var last = path.split("/").pop() || "";
      return last.replace(/\.html?$/i, "");
    } catch (e) {
      return "";
    }
  }

  function track(name, data) {
    if (!window.umami || typeof window.umami.track !== "function") return;
    try {
      window.umami.track(name, data);
    } catch (e) {
      /* a blocked or failed tracker must never break the page */
    }
  }

  function classify(link) {
    var href = link.getAttribute("href") || "";
    if (!href) return null;
    if (href.charAt(0) === "#") return { kind: "anchor", target: href };
    if (href.indexOf("mailto:") === 0) return { kind: "email", target: href.slice(7) };
    if (href.indexOf("tel:") === 0) return { kind: "phone", target: href };

    var url;
    try {
      url = new URL(href, location.href);
    } catch (e) {
      return null;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;

    var host = url.hostname.toLowerCase();
    if (host === location.hostname.toLowerCase()) {
      if (link.hasAttribute("download") || /\.pdf$/i.test(url.pathname)) {
        return { kind: "resume", target: url.pathname.split("/").pop() };
      }
      if (url.pathname === location.pathname && url.hash) {
        return { kind: "anchor", target: url.hash };
      }
      return { kind: "internal", target: url.pathname };
    }
    if (host === "github.com") {
      var parts = url.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && parts[0] === "shreyash-sharma-byte") {
        return { kind: "repo", target: parts[0] + "/" + parts[1] };
      }
      return { kind: "github", target: host };
    }
    if (/(^|\.)linkedin\.com$/.test(host)) return { kind: "linkedin", target: host };
    if (/(^|\.)tailae7ebb\.ts\.net$/.test(host)) return { kind: "live_demo", target: host };
    return { kind: "external", target: host };
  }

  function closestProject(node) {
    while (node && node !== document) {
      if (node.nodeType === 1 && node.classList && node.classList.contains("project")) {
        return node;
      }
      node = node.parentNode;
    }
    return null;
  }

  function projectFromArticle(article) {
    var a = article.querySelector("h3 a[href]") || article.querySelector(".project__links a[href]");
    if (a) {
      var slug = slugFromHref(a.getAttribute("href"));
      if (slug) return slug;
    }
    var h = article.querySelector("h3");
    return h ? compact(h.textContent).slice(0, 60) : "";
  }

  function linkLabel(link, article) {
    var label = compact(link.textContent).slice(0, 80);
    if (label) return label;
    var img = link.querySelector("img[alt]");
    if (img) {
      label = compact(img.getAttribute("alt")).slice(0, 80);
      if (label) return label;
    }
    if (article) {
      var h = article.querySelector("h3");
      if (h) return compact(h.textContent).slice(0, 80);
    }
    return "image link";
  }

  function sectionLabel(section) {
    var ids = compact(section.getAttribute("aria-labelledby")).split(" ").filter(Boolean);
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) {
        var text = compact(el.textContent);
        if (text) return text.slice(0, 80);
      }
    }
    var heading = section.querySelector("h1, h2, h3, h4");
    if (heading) {
      var headingText = compact(heading.textContent);
      if (headingText) return headingText.slice(0, 80);
    }
    return compact(section.id || section.getAttribute("aria-label") || "section").slice(0, 80);
  }

  function init() {
    var page = pageSlug();

    document.addEventListener(
      "click",
      function (event) {
        var el = event.target;
        while (el && el !== document && !(el.nodeName === "A" && el.href)) {
          el = el.parentNode;
        }
        if (!el || el === document) return;
        var info = classify(el);
        if (!info) return;
        var article = closestProject(el);
        var data = {
          kind: info.kind,
          target: info.target,
          label: linkLabel(el, article),
          page: page,
        };
        if (article) {
          var project = projectFromArticle(article);
          if (project) data.project = project;
        }
        track("link_click", data);
      },
      true
    );

    if (!("IntersectionObserver" in window)) return;

    var targets = [];
    var sections = document.querySelectorAll("main section");
    for (var i = 0; i < sections.length; i++) {
      targets.push({
        el: sections[i],
        name: "section_seen",
        data: { section: sectionLabel(sections[i]), page: page },
      });
    }
    var articles = document.querySelectorAll("article.project");
    for (var j = 0; j < articles.length; j++) {
      var project = projectFromArticle(articles[j]);
      if (!project) continue;
      targets.push({
        el: articles[j],
        name: "project_seen",
        data: { project: project, page: page },
      });
    }

    if (!targets.length) return;

    var seen = typeof WeakSet === "function" ? new WeakSet() : null;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          if (seen && seen.has(entry.target)) return;
          var height = entry.boundingClientRect.height || 0;
          var visible = entry.intersectionRect.height || 0;
          var needed = Math.max(24, Math.min(140, height * 0.2));
          if (visible < needed) return;
          if (seen) seen.add(entry.target);
          for (var k = 0; k < targets.length; k++) {
            if (targets[k].el === entry.target) {
              track(targets[k].name, targets[k].data);
              observer.unobserve(entry.target);
              break;
            }
          }
        });
      },
      { threshold: [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.35, 0.5, 0.75, 1] }
    );

    for (var t = 0; t < targets.length; t++) {
      observer.observe(targets[t].el);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
