import { useRouter } from "vue-router";
import { useUiStore } from "@/stores/ui";
import { useCourseStore } from "@/stores/courses";
import { useToast } from "./useToast";

/** 在“课程检索”的常规视图 / 树状视图中定位到某门课程 */
export function useCourseLocate() {
  const router = useRouter();
  const ui = useUiStore();
  const courses = useCourseStore();
  const { showToast } = useToast();

  function locate(courseId, mode = "graph") {
    const course = courses.courseById(courseId);
    if (!course) return;
    // 通识选修等未纳入知识图谱的课程，自动退回常规视图定位
    const target = mode === "graph" && course.inGraph === false ? "table" : mode;
    ui.closeModals();
    ui.query = "";
    ui.hoveredNodeId = null;
    if (target === "graph") {
      ui.graphZoom = 1;
      ui.graphPan = { x: 16, y: 10 };
      if (course.isPE) ui.showPE = true;
      if (!course.majors.includes(ui.graphMajor)) ui.graphMajor = course.majors[0] || "软件工程";
    } else {
      ui.tableMajor = "全部专业";
      ui.filters = {
        reqMajor: true,
        reqGeneral: true,
        elecMajor: true,
        elecGeneral: true,
        other: true,
        onlyMastered: false
      };
    }
    ui.locatedCourseId = course.id;
    router.push({ name: "search", query: { view: target } });
    showToast(`已在${target === "graph" ? "树状视图" : "常规视图"}中定位《${course.shortName}》`, "info");
  }

  return { locate };
}
