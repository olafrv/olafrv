import { createRouter, createWebHistory } from "vue-router";
import { setPageMeta } from "./seo";
import site from "../../site.config.js";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: () => import("@/views/HomePage.vue"),
      meta: { title: null },
    },
    {
      path: "/articles",
      component: () => import("@/views/ArticlesPage.vue"),
      meta: {
        title: "Articles and slides",
        description:
          `Articles and slide decks by ${site.name} on technology.`,
      },
    },
    {
      // ArticlePage sets its own title, description and canonical
      // (including ?id=N) once it knows which article it shows.
      path: "/article",
      component: () => import("@/views/ArticlePage.vue"),
      meta: { selfManagedMeta: true },
    },
    {
      // In-app navigation to an unknown path, and old WordPress URLs (below).
      // Direct requests to unknown paths never get here: the host serves
      // 404.html with a 404 status.
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("@/views/NotFoundPage.vue"),
      meta: { title: "Page not found", noindex: true },
    },
  ],
});

// "/?p=588" and the like (site.config.js goneHomeParams): old WordPress posts
// that are gone. Show the not-found page (noindex) and keep the URL as it is.
router.beforeEach((to) => {
  const gone = to.path === "/" && site.goneHomeParams.some((param) => param in to.query);
  if (gone && to.name !== "not-found") {
    return { name: "not-found", params: { pathMatch: [] }, query: to.query, hash: to.hash, replace: true };
  }
});

router.beforeEach((to) => {
  if (to.path.includes('/futbol')) {
    window.location.href = "https://app.olafrv.com" + to.path;
  }
});

router.afterEach((to) => {
  if (to.meta.selfManagedMeta) return;
  setPageMeta({
    title: to.meta.title,
    description: to.meta.description,
    // "/articles/" and "/articles" are one page: canonicalize without the slash.
    path: to.path.length > 1 ? to.path.replace(/\/+$/, "") : to.path,
    noindex: to.meta.noindex,
  });
});

export default router;
