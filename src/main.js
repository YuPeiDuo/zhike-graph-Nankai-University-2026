import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { useUserStore } from "./stores/user";
import { useCourseStore } from "./stores/courses";
import { useTaskStore } from "./stores/tasks";
import "./styles/main.css";

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);

// 先恢复登录状态与学习记录，再安装路由，避免刷新页面时被守卫误判为未登录
const user = useUserStore(pinia);
user.hydrate();
if (user.loggedIn) {
  useCourseStore(pinia).loadForProfile();
  useTaskStore(pinia).loadForProfile();
}

app.use(router);
app.mount("#app");
