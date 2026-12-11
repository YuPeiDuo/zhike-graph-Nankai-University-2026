import { defineStore } from 'pinia';

const defaultFilters = () => ({
  reqMajor: true,
  reqGeneral: true,
  elecMajor: true,
  elecGeneral: true,
  other: true,
  onlyMastered: false
});

/** 跨页面共享的界面状态（检索、图谱、培养计划视图、弹窗） */
export const useUiStore = defineStore('ui', {
  state: () => ({
    // 课程检索
    query: '',
    sortBy: 'code',
    tableMajor: '全部专业',
    filters: defaultFilters(),
    // 图谱
    graphMajor: '软件工程',
    showPE: true,
    enhancedVisual: true,
    graphZoom: 1,
    graphPan: { x: 16, y: 10 },
    hoveredNodeId: null,
    locatedCourseId: null,
    // 培养计划
    planViewMode: 'semester',
    // 任务
    taskFilter: 'all',
    taskCourseFilter: 'all',
    // 弹窗
    courseModal: null,
    noteModalId: null
  }),
  actions: {
    resetForMajor(major) {
      this.query = '';
      this.sortBy = 'code';
      this.tableMajor = '全部专业';
      this.filters = defaultFilters();
      this.graphMajor = major;
      this.showPE = true;
      this.enhancedVisual = true;
      this.graphZoom = 1;
      this.graphPan = { x: 16, y: 10 };
      this.hoveredNodeId = null;
      this.locatedCourseId = null;
      this.planViewMode = 'semester';
      this.taskFilter = 'all';
      this.taskCourseFilter = 'all';
      this.courseModal = null;
      this.noteModalId = null;
    },
    openCourse(id) {
      this.courseModal = { type: 'course', id };
    },
    openPlanCourse(uid, moduleName) {
      this.courseModal = { type: 'plan', uid, moduleName };
    },
    openNote(id) {
      this.noteModalId = id;
    },
    closeModals() {
      this.courseModal = null;
      this.noteModalId = null;
    },
    zoomIn() {
      this.graphZoom = Math.min(1.6, +(this.graphZoom + 0.12).toFixed(2));
    },
    zoomOut() {
      this.graphZoom = Math.max(0.55, +(this.graphZoom - 0.12).toFixed(2));
    },
    resetView(width) {
      this.graphZoom = Math.min(1, Math.max(0.55, ((width || 960) - 32) / 920));
      this.graphPan = { x: 16, y: 10 };
      this.locatedCourseId = null;
    }
  }
});
