// Per-page <title>, description, canonical and robots tags for this SPA.
// Every URL serves the same index.html, so without these Google treats the
// pages (and the www / pages.dev copies) as duplicates of each other.

import site from "../../site.config.js";

function upsertMeta(name, content) {
  let el = document.head.querySelector(`meta[name="${name}"]`);
  if (content == null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (href == null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/**
 * @param {object} opts
 * @param {string} [opts.title]  Page title; the site name is appended.
 * @param {string} [opts.description]
 * @param {string} opts.path     Canonical path, e.g. "/article?id=3".
 * @param {boolean} [opts.noindex]
 */
export function setPageMeta({ title, description, path, noindex = false }) {
  document.title = title ? `${title} | ${site.name}` : site.name;
  upsertMeta("description", description || site.description);
  upsertMeta("robots", noindex ? "noindex" : null);
  // A noindex page has no canonical: "/?p=588" shows the not-found page at
  // path "/", and a canonical to the home page would contradict the noindex.
  upsertCanonical(noindex ? null : site.url + path);
}
