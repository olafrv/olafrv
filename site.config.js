// The site's identity, defined once. Used by:
// - the app (src/plugins/seo.js): page titles, descriptions, canonical URLs;
// - the build (vite.config.js): index.html and 404.html placeholders
//   (%SITE_NAME%, %SITE_DESCRIPTION%), robots.txt and sitemap.xml.
export default {
  // Canonical origin, no trailing slash.
  url: "https://olafrv.com",
  name: "Olaf Reitmaier Veracierta",
  description: "Olaf Reitmaier Veracierta: articles and slides on technology.",
};
