import { createRouter, createWebHistory } from "vue-router";
import { setPageMeta } from "./seo";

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
          "Articles and slide decks by Olaf Reitmaier Veracierta on cloud, Kubernetes, AWS, networking and software architecture.",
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
      // In-app navigation to an unknown path. Direct requests to unknown
      // paths never get here: the host serves 404.html with a 404 status.
      path: "/:pathMatch(.*)*",
      component: () => import("@/views/NotFoundPage.vue"),
      meta: { title: "Page not found", noindex: true },
    },
  ],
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
