import { createRouter, createWebHashHistory } from "vue-router";
import Home from "../views/Home.vue";
import { practiceRoutes } from "../modules/practice";
import { errorBookRoutes } from "../modules/errorBook";
import { examRoutes } from "../modules/exam";
import { importRoutes } from "../modules/import"; // 新增

const routes = [
  { path: "/", component: Home },
  ...practiceRoutes,
  ...errorBookRoutes,
  ...examRoutes,
  ...importRoutes, // 新增
];

export default createRouter({
  history: createWebHashHistory(),
  routes,
});
