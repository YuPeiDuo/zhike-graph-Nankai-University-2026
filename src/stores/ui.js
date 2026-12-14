import { defineStore } from "pinia";

const defaultFilters = () => ({
  reqMajor: true,
  reqGeneral: true,
  elecMajor: true,
  elecGeneral: true
});

/** 跨页面共享的界面状态（检索条件、图谱视图、培养计划视图、弹窗） */
export const useUiStore = defineStore("ui", {
  state: () => ({
    // 课程检索
    query: "",
    sortBy: "code",
    filters: defaultFilters(),
    // 图谱
    graphZoom: 1,
    graphPan: { x: 10, y: 6 },
    locatedNodeId: null,
    // 培养计划
    planViewMode: "semester",
    // 任务
    taskFilter: "all",
    taskCourseFilter: "all",
    // 弹窗
    courseModal: null,
    noteModalId: null
  }),
  actions: {
    resetForMajor() {
      this.query = "";
      this.sortBy = "code";
      this.filters = defaultFilters();
      this.graphZoom = 1;
      this.graphPan = { x: 10, y: 6 };
      this.locatedNodeId = null;
      this.planViewMode = "semester";
      this.taskFilter = "all";
      this.taskCourseFilter = "all";
      this.courseModal = null;
      this.noteModalId = null;
    },
    openCourse(id) {
      this.courseModal = { type: "course", id };
    },
    openPlanCourse(uid, moduleName) {
      this.courseModal = { type: "plan", uid, moduleName };
    },
    openNote(id) {
      this.noteModalId = id;
    },
    closeModals() {
      this.courseModal = null;
      this.noteModalId = null;
    },
    zoomIn() {
      this.graphZoom = Math.min(1.6, +(this.graphZoom + 0.1).toFixed(2));
    },
    zoomOut() {
      this.graphZoom = Math.max(0.6, +(this.graphZoom - 0.1).toFixed(2));
    }
  }
});
