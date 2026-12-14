import { useRouter } from "vue-router";
import { useUiStore } from "@/stores/ui";
import { useCourseStore } from "@/stores/courses";
import { useToast } from "./useToast";

/** 在“课程检索”的常规视图 / 树状视图中定位到某门课程 */
export function useCourseLocate() {
  const router = useRouter();
  const ui = useUiStore();
  const courseStore = useCourseStore();
  const { showToast } = useToast();

  function locate(courseId, mode = "graph") {
    const course = courseStore.courseById(courseId);
    if (!course) return;
    ui.closeModals();
    ui.query = "";

    if (mode === "graph") {
      ui.graphZoom = 1;
      ui.graphPan = { x: 10, y: 6 };
      ui.locatedNodeId = course.id;
      router.push({ name: "search", query: { view: "graph" } });
      showToast(`已在树状视图中定位《${course.name}》`, "info");
      return;
    }

    ui.locatedNodeId = null;
    ui.query = course.code;
    router.push({ name: "search", query: { view: "table" } });
    showToast(`已在常规视图中定位《${course.name}》`, "info");
  }

  return { locate };
}
