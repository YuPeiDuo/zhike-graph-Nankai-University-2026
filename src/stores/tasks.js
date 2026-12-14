import { defineStore } from "pinia";
import { addTask } from "@/services/tasks";
import { useCourseStore } from "./courses";

/** 课程任务提醒（随账号档案保存，初始为空） */
export const useTaskStore = defineStore("tasks", {
  state: () => ({
    tasks: []
  }),
  getters: {
    pendingCount: (state) => state.tasks.filter((task) => !task.done).length
  },
  actions: {
    reset() {
      this.tasks = [];
    },
    apply(tasks) {
      this.tasks = Array.isArray(tasks) ? tasks : [];
    },
    add(payload) {
      return addTask(this.tasks, useCourseStore().courses, payload);
    },
    toggle(id) {
      const task = this.tasks.find((item) => item.id === id);
      if (task) task.done = !task.done;
    },
    remove(id) {
      this.tasks = this.tasks.filter((task) => task.id !== id);
    },
    removeByCourse(courseId) {
      this.tasks = this.tasks.filter((task) => task.courseId !== courseId);
    }
  }
});
