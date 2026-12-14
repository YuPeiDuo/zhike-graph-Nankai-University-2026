import { defineStore } from "pinia";
import { INITIAL_TASKS } from "@/data/courses";
import { addTask } from "@/services/tasks";
import { loadProfile } from "@/services/storage";
import { clone } from "@/services/utils";
import { useUserStore } from "./user";
import { useCourseStore } from "./courses";

/** 课程任务提醒 */
export const useTaskStore = defineStore("tasks", {
  state: () => ({
    tasks: clone(INITIAL_TASKS)
  }),
  getters: {
    pendingCount: (state) => state.tasks.filter((t) => !t.done).length
  },
  actions: {
    reset() {
      this.tasks = clone(INITIAL_TASKS);
    },
    loadForProfile() {
      const user = useUserStore();
      const courseStore = useCourseStore();
      const data = loadProfile(user.studentId, user.major);
      const list = data && Array.isArray(data.tasks) ? data.tasks : clone(INITIAL_TASKS);
      // 过滤掉关联课程已被删除的旧任务
      const validIds = new Set(courseStore.courses.map((c) => c.id));
      this.tasks = list.filter((task) => validIds.has(task.courseId));
    },
    add(payload) {
      const courses = useCourseStore().courses;
      return addTask(this.tasks, courses, payload);
    },
    toggle(id) {
      const task = this.tasks.find((t) => t.id === id);
      if (task) task.done = !task.done;
    },
    remove(id) {
      this.tasks = this.tasks.filter((t) => t.id !== id);
    }
  }
});
