/* The dashboard knows who landed on each page from Umami's automatic pageview.
   This file records what the default tracker cannot see: links clicked, project
   cards genuinely seen, and sections that stayed meaningfully in the viewport.
   Loading a page does not by itself mark every card or section as seen. */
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
  try {
    if (localStorage.getItem("umami.disabled") === "1") return;
  } catch (e) {
    /* private mode or a blocked store: continue with the tracker's own checks */
  }

  var DWELL_MS = 1000;
  var VISIBLE_RATIO = 0.5;
  var MIN_VISIBLE_PX = 120;
  var CLICK_DEDUPE_MS = 1500;

  function compact(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }

  function slug(text) {
    return compact(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "page";
  }

  function pageFromPath(path) {
    if (!path || /\/$/.test(path) || /\/index\.html$/.test(path)) return "home";
    var last = path.split("/").pop() || "";
    return slug(last.replace(/\.html?$/i, ""));
  }

  function pageSlug() {
    return pageFromPath(location.pathname);
  }

  function closest(node, selector) {
    while (node && node !== document) {
      if (node.nodeType === 1 && node.matches && node.matches(selector)) return node;
      node = node.parentNode;
    }
    return null;
  }

  function slugFromHref(href) {
    if (!href) return "";
    try {
      var path = new URL(href, location.href).pathname;
      return pageFromPath(path);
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
    if (href.charAt(0) === "#") return { kind: "anchor", target: href.slice(0, 80) };
    if (href.indexOf("mailto:") === 0) {
      return { kind: "email", target: href.slice(7).split("?")[0].slice(0, 120) };
    }
    if (href.indexOf("tel:") === 0) return { kind: "phone", target: href.slice(0, 80) };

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
        return { kind: "resume", target: url.pathname.split("/").pop().slice(0, 120) };
      }
      if (url.pathname === location.pathname && url.hash) {
        return { kind: "anchor", target: url.hash.slice(0, 80) };
      }
      return { kind: "internal", target: pageFromPath(url.pathname) };
    }
    if (host === "github.com") {
      var parts = url.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && parts[0] === "shreyash-sharma-byte") {
        return { kind: "repo", target: (parts[0] + "/" + parts[1]).slice(0, 120) };
      }
      return { kind: "github", target: host };
    }
    if (/(^|\.)linkedin\.com$/.test(host)) return { kind: "linkedin", target: host };
    if (/(^|\.)tailae7ebb\.ts\.net$/.test(host)) return { kind: "live_demo", target: host };
    return { kind: "external", target: host };
  }

  function projectFromArticle(article) {
    var a = article.querySelector("h3 a[href]") || article.querySelector(".project__links a[href]");
    if (a) {
      var slugValue = slugFromHref(a.getAttribute("href"));
      if (slugValue && slugValue !== "home") return slugValue;
    }
    var h = article.querySelector("h3");
    return h ? slug(h.textContent).slice(0, 60) : "";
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

  function linkPlacement(link, article) {
    if (article) return "card";
    if (closest(link, ".site-head, .site-foot, .skip")) return "nav";
    if (closest(link, "nav")) return "toc";
    return "content";
  }

  function sectionLabel(section) {
    var ids = compact(section.getAttribute("aria-labelledby")).split(" ").filter(Boolean);
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) {
        var text = compact(el.textContent);
        if (text) return text.slice(0, 60);
      }
    }
    var heading = section.querySelector("h1, h2, h3, h4");
    if (heading) {
      var headingText = compact(heading.textContent);
      if (headingText) return headingText.slice(0, 60);
    }
    return compact(section.id || section.getAttribute("aria-label") || "section").slice(0, 60);
  }

  function visibleEnough(el) {
    var rect = el.getBoundingClientRect();
    var viewport = window.innerHeight || document.documentElement.clientHeight || 0;
    var visible = Math.min(rect.bottom, viewport) - Math.max(rect.top, 0);
    if (visible <= 0) return false;
    var needed = Math.min(
      rect.height,
      Math.max(MIN_VISIBLE_PX, VISIBLE_RATIO * Math.min(rect.height, viewport))
    );
    return visible >= needed;
  }

  function init() {
    var page = pageSlug();
    var clickTimes = typeof WeakMap === "function" ? new WeakMap() : null;
    var isCasePage = page !== "home" && !!document.querySelector(".case-pager");

    document.addEventListener(
      "click",
      function (event) {
        var el = event.target;
        while (el && el !== document && !(el.nodeName === "A" && el.href)) {
          el = el.parentNode;
        }
        if (!el || el === document) return;

        var article = closest(el, "article.project");
        var placement = linkPlacement(el, article);
        var info = classify(el);
        if (!info) return;

        if (placement === "nav" && (info.kind === "internal" || info.kind === "anchor")) {
          return;
        }
        if (info.kind === "anchor" && info.target === "#main") return;

        if (clickTimes) {
          var now = Date.now();
          var last = clickTimes.get(el);
          if (last && now - last < CLICK_DEDUPE_MS) return;
          clickTimes.set(el, now);
        }

        var data = {
          kind: info.kind,
          target: info.target,
          placement: placement,
          label: linkLabel(el, article),
          page: page,
        };
        var project = article ? projectFromArticle(article) : isCasePage ? page : "";
        if (project) data.project = project;
        track("link_click", data);
      },
      true
    );

    if (!("IntersectionObserver" in window)) return;

    var targets = [];
    var sections = document.querySelectorAll("main section");
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      if (section.classList.contains("hero") || section.classList.contains("entry")) continue;
      targets.push({
        el: section,
        name: "section_seen",
        data: { section: page + ": " + sectionLabel(section), page: page },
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
    var observer;

    function findTarget(el) {
      for (var k = 0; k < targets.length; k++) {
        if (targets[k].el === el) return targets[k];
      }
      return null;
    }

    function evaluate(target) {
      if (seen && seen.has(target.el)) return;
      var visible = document.visibilityState !== "hidden" && visibleEnough(target.el);
      if (visible) {
        if (!target.timer) {
          target.timer = setTimeout(function () {
            target.timer = null;
            if (
              (seen && seen.has(target.el)) ||
              document.visibilityState === "hidden" ||
              !visibleEnough(target.el)
            ) {
              return;
            }
            if (seen) seen.add(target.el);
            observer.unobserve(target.el);
            track(target.name, target.data);
          }, DWELL_MS);
        }
      } else if (target.timer) {
        clearTimeout(target.timer);
        target.timer = null;
      }
    }

    observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (seen && seen.has(entry.target)) return;
          var target = findTarget(entry.target);
          if (target) evaluate(target);
        });
      },
      { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.75, 1] }
    );

    document.addEventListener("visibilitychange", function () {
      for (var t = 0; t < targets.length; t++) evaluate(targets[t]);
    });

    for (var n = 0; n < targets.length; n++) {
      observer.observe(targets[n].el);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
