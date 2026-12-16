// Turns the routing rules in site.config.js (appRoutes, redirects) into each
// host's own format, so the rules are written once:
// - cloudflareRedirects(): dist/_redirects (Cloudflare Pages; Netlify reads
//   the same format);
// - nginxRoutes(): location blocks included in docker/nginx.conf's server;
// - nginxWwwRedirect(): a server block sending www.<host> to the canonical URL;
// - isGoneHomeRequest(): the goneHomeParams check for functions/index.js
//   (Cloudflare Pages); nginxRoutes() writes the same check for nginx.

// Allowed characters. A rule outside these fails the build instead of being
// escaped, so nothing in the config can break or inject host config.
const PATH = /^\/[A-Za-z0-9._/-]*$/;
const TARGET = /^(https:\/\/[A-Za-z0-9.-]+)?\/[A-Za-z0-9._/:?=&-]*$/;
const PARAM = /^[A-Za-z0-9_]+$/;

function checkRules(site) {
  for (const route of site.appRoutes) {
    if (!PATH.test(route)) throw new Error(`site.config.js appRoutes: invalid path "${route}"`);
  }
  for (const { from, to } of site.redirects) {
    const path = from.endsWith("/*") ? from.slice(0, -2) : from;
    if (!PATH.test(path)) throw new Error(`site.config.js redirects: invalid from "${from}"`);
    if (!TARGET.test(to)) throw new Error(`site.config.js redirects: invalid to "${to}"`);
    if (to.includes(":splat") && !from.endsWith("/*")) {
      throw new Error(`site.config.js redirects: ":splat" in "${to}" needs a "from" ending in "/*"`);
    }
  }
  for (const param of site.goneHomeParams) {
    if (!PARAM.test(param)) throw new Error(`site.config.js goneHomeParams: invalid name "${param}"`);
  }
}

// True for the home page with an old WordPress parameter, e.g. "/?p=588".
export function isGoneHomeRequest(site, url) {
  return url.pathname === "/" && site.goneHomeParams.some((param) => url.searchParams.has(param));
}

export function cloudflareRedirects(site) {
  checkRules(site);
  return [
    "# Generated from site.config.js by build/hosting.js. Do not edit.",
    ...site.redirects.map(({ from, to }) => `${from} ${to} 301`),
    // App routes are rewritten to "/", not "/index.html": Pages 308-redirects
    // /index.html to /, which would turn the rewrite into a redirect home.
    ...site.appRoutes.map((route) => `${route} / 200`),
    "",
  ].join("\n");
}

export function nginxRoutes(site) {
  checkRules(site);
  const lines = ["# Generated from site.config.js by build/hosting.js. Do not edit."];

  for (const { from, to } of site.redirects) {
    // Like Cloudflare: keep the visitor's query string unless "to" has its own.
    const hasQuery = to.includes("?");
    if (from.endsWith("/*")) {
      // "location ^~" matches the prefix literally; the rewrite only captures
      // the rest. nginx appends the query string itself; a trailing "?" stops it.
      const prefix = from.slice(0, -1); // keeps the trailing "/"
      const target = to.replace(":splat", "$1") + (hasQuery ? "?" : "");
      lines.push(`location ^~ ${prefix} { rewrite ^${prefix}(.*)$ ${target} permanent; }`);
    } else {
      const target = hasQuery ? to : `${to}$is_args$args`;
      lines.push(`location = ${from} { return 301 ${target}; }`);
    }
  }

  for (const route of site.appRoutes) {
    lines.push(`location = ${route} { try_files /index.html =404; }`);
  }

  // isGoneHomeRequest(): "/?p=588" gets 404.html (error_page) with status 404.
  if (site.goneHomeParams.length) {
    const params = site.goneHomeParams.join("|");
    lines.push(
      `location = / { if ($args ~ "(^|&)(${params})(=|&|$)") { return 404; } try_files /index.html =404; }`,
    );
  }
  return lines.join("\n") + "\n";
}

export function nginxWwwRedirect(site) {
  const host = new URL(site.url).host;
  return [
    "# Generated from site.config.js by build/hosting.js. Do not edit.",
    "server {",
    "    listen 80;",
    "    http2 off;",
    `    server_name www.${host};`,
    "    server_tokens off;",
    `    return 301 ${site.url}$request_uri;`,
    "}",
    "",
  ].join("\n");
}
