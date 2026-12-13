// Per-page <title>, description, canonical and robots tags for this SPA.
// Every URL serves the same index.html, so without these Google treats the
// pages (and the www / pages.dev copies) as duplicates of each other.

export const SITE_URL = "https://olafrv.com";
export const SITE_NAME = "Olaf Reitmaier Veracierta";
export const DEFAULT_DESCRIPTION =
  "Olaf Reitmaier Veracierta: cloud, infrastructure and software architecture articles and slides.";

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
  document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  upsertMeta("description", description || DEFAULT_DESCRIPTION);
  upsertMeta("robots", noindex ? "noindex" : null);
  upsertCanonical(SITE_URL + path);
}
