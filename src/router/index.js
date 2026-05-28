import { createRouter, createWebHashHistory } from "vue-router";
import Home from "../views/Home.vue";
import { practiceRoutes } from "../modules/practice";
import { errorBookRoutes } from "../modules/errorBook";
import { examRoutes } from "../modules/exam";
import { collectionRoutes } from '../modules/collection'
import { examRecordRoutes } from '../modules/examRecord'
import { authRoutes } from '../modules/auth'

const routes = [
  { path: '/', component: Home },
  ...practiceRoutes,
  ...errorBookRoutes,
  ...examRoutes,
  ...authRoutes,
  ...collectionRoutes,       // ← 必须已导入且不为空
  ...examRecordRoutes        // ← 必须已导入且不为空
];

export default createRouter({
  history: createWebHashHistory(),
  routes,
});
