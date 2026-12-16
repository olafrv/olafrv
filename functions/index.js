// Cloudflare Pages Function. Its file name makes Pages run it for "/" only;
// every other path is served as a static file without it.
// "/?p=588" and the like (site.config.js goneHomeParams) get 404.html with
// status 404, as nginx does (build/hosting.js); anything else goes on to
// index.html as before.
import site from "../site.config.js";
import { isGoneHomeRequest } from "../build/hosting.js";

// No file has this path, so Pages answers it with 404.html.
const MISSING = "/.gone";

export async function onRequest({ request, env, next }) {
  if (!isGoneHomeRequest(site, new URL(request.url))) return next();
  const page = await env.ASSETS.fetch(new URL(MISSING, request.url));
  return new Response(page.body, { status: 404, headers: page.headers });
}
