import { defineStore } from "pinia";
import { INITIAL_COURSES, INITIAL_NOTES } from "@/data/courses";
import {
  recomputeUnlocks,
  setCourseStatus,
  dropCourse,
  addCustomCourse as createCustomCourse,
  removeCustomCourse,
  updateCourseSchedule,
  skipCourseWeek,
  restoreCourseWeek
} from "@/services/courses";
import { loadProfile } from "@/services/storage";
import { PLAN_STATUS_META } from "@/data/plan";
import { clone } from "@/services/utils";
import { useUserStore } from "./user";

/** 课程库、学习备注与修读状态（按学号 + 专业隔离持久化） */
export const useCourseStore = defineStore("courses", {
  state: () => ({
    courses: clone(INITIAL_COURSES),
    notes: clone(INITIAL_NOTES),
    // 培养计划中未关联课程库的课程，其修读状态单独保存在这里（按课程代码）
    planStatus: {},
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
      this.planStatus = {};
    },
    loadForProfile() {
      const user = useUserStore();
      this.reset();
      const data = loadProfile(user.studentId, user.major);
      if (data) {
        // 以最新课程库为准做一次合并：新增课程会出现，已删除的课程不会残留，
        // 已有课程保留本地的修读状态与成绩，避免旧存档把页面变回旧数据。
        if (Array.isArray(data.courses) && data.courses.length) {
          const saved = new Map(data.courses.map((c) => [c.id, c]));
          const base = INITIAL_COURSES.map((item) => {
            const prev = saved.get(item.id);
            if (!prev) return clone(item);
            return {
              ...item,
              status: prev.status ?? item.status,
              score: prev.score ?? item.score,
              schedule: prev.schedule ?? item.schedule,
              retakeScore: prev.retakeScore,
              weekStart: prev.weekStart ?? item.weekStart,
              weekEnd: prev.weekEnd ?? item.weekEnd,
              skipWeeks: prev.skipWeeks ?? item.skipWeeks ?? []
            };
          });
          // 保留用户自己添加的课程
          const custom = data.courses.filter((c) => c && c.custom);
          this.courses = [...base, ...custom];
        }
        if (data.notes) {
          const ids = new Set(this.courses.map((c) => c.id));
          this.notes = Object.fromEntries(
            Object.entries(data.notes).filter(([courseId]) => ids.has(courseId))
          );
        }
        if (data.planStatus && typeof data.planStatus === "object") {
          this.planStatus = { ...data.planStatus };
        }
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
    },
    addCustom(payload) {
      return createCustomCourse(this.courses, useUserStore().major, payload);
    },
    removeCustom(id) {
      return removeCustomCourse(this.courses, id);
    },
    updateSchedule(id, payload) {
      const course = this.courseById(id);
      if (!course) return "课程不存在";
      return updateCourseSchedule(this.courses, useUserStore().major, course, payload);
    },
    skipWeek(id, week) {
      return skipCourseWeek(this.courseById(id), week);
    },
    restoreWeek(id, week) {
      return restoreCourseWeek(this.courseById(id), week);
    },
    setPlanStatus(code, status) {
      if (!Object.hasOwn(PLAN_STATUS_META, status)) return "无效状态";
      this.planStatus[code] = status;
      return "";
    }
  }
});
