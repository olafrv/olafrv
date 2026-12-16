// The site's settings, defined once. Used by:
// - the app (src/plugins/seo.js): page titles, descriptions, canonical URLs;
// - the build (vite.config.js): index.html and 404.html placeholders
//   (%SITE_NAME%, %SITE_DESCRIPTION%), robots.txt and sitemap.xml;
// - the build (build/hosting.js): the routing rules for every host,
//   dist/_redirects (static hosts: Netlify, Cloudflare Pages) and dist-nginx/
//   (Docker).
// Plain text only: no ", < or >. Values are pasted into the HTML as they are.
export default {
  // Canonical origin, no trailing slash. "www." redirects here (nginx; on
  // Cloudflare it is a Redirect Rule in the dashboard).
  url: "https://olafrv.com",
  name: "Olaf Reitmaier Veracierta",
  description: "Olaf Reitmaier Veracierta: articles and slides on technology.",

  // Paths the Vue app serves (index.html, status 200). Every other path that
  // is not a file in dist/ gets 404.html with status 404.
  // Keep in step with the routes in src/plugins/router.js.
  appRoutes: ["/articles", "/article"],

  // Permanent (301) redirects, matched in this order.
  // - "from" is an exact path, or a path ending in "/*" for everything below it;
  //   then ":splat" in "to" is the part the "*" matched.
  // - Paths only: letters, digits, "-", "_", "." and "/".
  // - The visitor's query string is kept, unless "to" has its own "?".
  redirects: [
    // One URL per page: drop the trailing slash.
    { from: "/articles/", to: "/articles" },

    // The football app lives on its own subdomain.
    { from: "/futbol", to: "https://app.olafrv.com/futbol/" },
    { from: "/futbol/*", to: "https://app.olafrv.com/futbol/:splat" },

    // Old WordPress / Pico URLs that still get requests and have a current
    // article. Every other old URL is gone on purpose and returns 404.
    { from: "/wordpress/wp-content/uploads/2013/12/SubversionV6.pdf", to: "/article?id=33" },
    { from: "/wordpress/wp-content/uploads/2013/12/SubversionV6.odp", to: "/article?id=33" },
    { from: "/wordpress/wp-content/uploads/2010/10/INTEROPERABILIDAD-EGOB-MACZUL-Olaf.pdf", to: "/article?id=10" },
    { from: "/pico/cloud/20101018-plataforma-de-interoperabilidad-en-el-marco-del-decreto-3390", to: "/article?id=10" },
    { from: "/wordpress/wp-content/uploads/2010/10/Virtualizacion-con-Xen-Debian-v3.odp", to: "/article?id=31" },
    { from: "/wordpress/wp-content/uploads/2010/01/HALBR-Linux.ppt", to: "/article?id=32" },
  ],

  // Query parameters of the old WordPress site. Those posts are gone, and
  // showing the home page for "/?p=588" made Google report duplicates of it.
  // - The app (src/plugins/router.js) shows its not-found page, noindex, on
  //   every host. Static hosts still answer 200: _redirects never matches
  //   query strings.
  // - nginx (build/hosting.js) also answers with a real 404.
  // Names only: letters, digits and "_".
  goneHomeParams: ["p", "page_id"],
};
