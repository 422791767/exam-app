export { default as ImportPage } from "./ImportPage.vue";

export const importRoutes = [
  { path: "/import", component: () => import("./ImportPage.vue") },
];
