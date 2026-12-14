import { useRouter } from "vue-router";
import { useUiStore } from "@/stores/ui";
import { useCourseStore } from "@/stores/courses";
import { useUserStore } from "@/stores/user";
import { findCurriculumNode } from "@/services/courses";
import { useToast } from "./useToast";

/** 在“课程检索”的常规视图 / 树状视图中定位到某门课程 */
export function useCourseLocate() {
  const router = useRouter();
  const ui = useUiStore();
  const courses = useCourseStore();
  const user = useUserStore();
  const { showToast } = useToast();

  function locate(courseId, mode = "graph") {
    const course = courses.courseById(courseId);
    if (!course) return;
    ui.closeModals();
    ui.query = "";

    if (mode === "graph") {
      const node = findCurriculumNode(courses.courses, user.major, courseId, courses.planStatus);
      if (node) {
        ui.graphZoom = 1;
        ui.graphPan = { x: 10, y: 6 };
        ui.locatedNodeId = node.id;
        ui.locatedCourseId = null;
        router.push({ name: "search", query: { view: "graph" } });
        showToast(`已在树状视图中定位《${course.shortName}》`, "info");
        return;
      }
      showToast(`《${course.shortName}》不在培养计划图谱中，已定位到常规视图`, "warn");
    }

    ui.locatedCourseId = course.id;
    ui.locatedNodeId = null;
    router.push({ name: "search", query: { view: "table" } });
    showToast(`已在常规视图中定位《${course.shortName}》`, "info");
  }

  return { locate };
}
