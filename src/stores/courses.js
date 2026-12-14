import { defineStore } from "pinia";
import { api } from "@/services/api";
import {
  createCourse,
  updateCourse as updateCourseService,
  deleteCourse as deleteCourseService,
  updateCourseSchedule,
  skipCourseWeek,
  restoreCourseWeek
} from "@/services/courses";
import { useUserStore } from "./user";
import { useTaskStore } from "./tasks";

/** 当前账号的课程与学习备注（从后端档案加载，初始为空） */
export const useCourseStore = defineStore("courses", {
  state: () => ({
    courses: [],
    notes: {},
    loaded: false
  }),
  getters: {
    courseById: (state) => (id) => state.courses.find((course) => course.id === id) || null
  },
  actions: {
    reset() {
      this.courses = [];
      this.notes = {};
      this.loaded = false;
    },
    applyProfile(profile) {
      this.courses = Array.isArray(profile?.courses) ? profile.courses : [];
      this.notes =
        profile?.notes && typeof profile.notes === "object" && !Array.isArray(profile.notes)
          ? profile.notes
          : {};
      this.loaded = true;
    },
    async loadFromServer() {
      const user = useUserStore();
      if (!user.token) return { error: "未登录" };
      const result = await api.loadProfile(user.token);
      if (result.error) return result;
      this.applyProfile(result.profile || {});
      useTaskStore().apply(result.profile?.tasks || []);
      return result;
    },
    add(payload) {
      return createCourse(this.courses, payload);
    },
    update(id, payload) {
      const course = this.courseById(id);
      if (!course) return "课程不存在";
      return updateCourseService(this.courses, course, payload);
    },
    remove(id) {
      const error = deleteCourseService(this.courses, id);
      if (error) return error;
      delete this.notes[id];
      useTaskStore().removeByCourse(id);
      return "";
    },
    updateSchedule(id, payload) {
      const course = this.courseById(id);
      if (!course) return "课程不存在";
      return updateCourseSchedule(this.courses, course, payload);
    },
    skipWeek(id, week) {
      return skipCourseWeek(this.courseById(id), week);
    },
    restoreWeek(id, week) {
      return restoreCourseWeek(this.courseById(id), week);
    },
    saveNote(id, note) {
      this.notes[id] = { ...note };
    }
  }
});
