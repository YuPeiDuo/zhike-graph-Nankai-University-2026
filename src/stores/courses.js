import { defineStore } from "pinia";
import { INITIAL_COURSES, INITIAL_NOTES } from "@/data/courses";
import { recomputeUnlocks, setCourseStatus, dropCourse } from "@/services/courses";
import { loadProfile } from "@/services/storage";
import { clone } from "@/services/utils";
import { useUserStore } from "./user";

/** 课程库、学习备注与修读状态（按学号 + 专业隔离持久化） */
export const useCourseStore = defineStore("courses", {
  state: () => ({
    courses: clone(INITIAL_COURSES),
    notes: clone(INITIAL_NOTES),
    loaded: false
  }),
  getters: {
    courseById: (state) => (id) => state.courses.find((c) => c.id === id),
    inProgressCourses: (state) => state.courses.filter((c) => c.status === "in_progress")
  },
  actions: {
    reset() {
      this.courses = clone(INITIAL_COURSES);
      this.notes = clone(INITIAL_NOTES);
    },
    loadForProfile() {
      const user = useUserStore();
      this.reset();
      const data = loadProfile(user.studentId, user.major);
      if (data) {
        if (Array.isArray(data.courses) && data.courses.length) this.courses = data.courses;
        if (data.notes) this.notes = data.notes;
      }
      recomputeUnlocks(this.courses);
      this.loaded = true;
    },
    setStatus(id, next) {
      const course = this.courseById(id);
      if (!course) return "课程不存在";
      return setCourseStatus(this.courses, useUserStore().major, course, next);
    },
    drop(id) {
      const course = this.courseById(id);
      if (!course) return "课程不存在";
      return dropCourse(this.courses, useUserStore().major, course);
    },
    saveNote(id, note) {
      this.notes[id] = { ...note };
    }
  }
});
