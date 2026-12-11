import { createRouter, createWebHistory } from "vue-router";
import { useUserStore } from "@/stores/user";

const routes = [
  { path: "/", redirect: { name: "search" } },
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/LoginView.vue"),
    meta: { public: true, title: "登录" }
  },
  {
    path: "/plan",
    name: "plan",
    component: () => import("@/views/PlanView.vue"),
    meta: { title: "培养计划" }
  },
  {
    path: "/schedule",
    name: "schedule",
    component: () => import("@/views/ScheduleView.vue"),
    meta: { title: "我的课表" }
  },
  {
    path: "/search",
    name: "search",
    component: () => import("@/views/SearchView.vue"),
    meta: { title: "课程检索" }
  },
  {
    path: "/selection",
    name: "selection",
    component: () => import("@/views/SelectionView.vue"),
    meta: { title: "选课中心" }
  },
  {
    path: "/tasks",
    name: "tasks",
    component: () => import("@/views/TasksView.vue"),
    meta: { title: "任务提醒" }
  },
  { path: "/:pathMatch(.*)*", redirect: { name: "search" } }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 })
});

router.beforeEach((to) => {
  const user = useUserStore();
  if (!user.loggedIn && to.name !== "login") {
    return { name: "login", query: { redirect: to.fullPath } };
  }
  if (user.loggedIn && to.name === "login") {
    return { name: "search" };
  }
  return true;
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · 智课图谱` : "智课图谱 · 课程管理系统";
});

export default router;
