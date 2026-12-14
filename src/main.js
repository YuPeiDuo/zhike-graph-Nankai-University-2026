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

const user = useUserStore(pinia);
const courseStore = useCourseStore(pinia);
const taskStore = useTaskStore(pinia);

// 先恢复登录会话并从服务端拉取学习档案，再挂载应用，避免刷新时被路由守卫误判
async function bootstrap() {
  user.hydrate();
  if (user.loggedIn) {
    const valid = await user.verifySession();
    if (valid) {
      await courseStore.loadFromServer();
    } else {
      courseStore.reset();
      taskStore.reset();
    }
  }
  app.use(router);
  app.mount("#app");
}

bootstrap();
