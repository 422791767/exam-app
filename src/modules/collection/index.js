export { useCollectionStore } from "./store";
export { default as CollectionPage } from "./CollectionPage.vue";

export const collectionRoutes = [
  { path: "/collection", component: () => import("./CollectionPage.vue") },
];
