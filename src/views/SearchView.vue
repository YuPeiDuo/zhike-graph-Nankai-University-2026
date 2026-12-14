<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Plus, RotateCcw, ZoomIn, ZoomOut } from "lucide-vue-next";
import { useCourseStore } from "@/stores/courses";
import { useUserStore } from "@/stores/user";
import { useUiStore } from "@/stores/ui";
import { buildCurriculumGraph, getFilteredTableCourses } from "@/services/courses";
import SearchSidebar from "@/components/SearchSidebar.vue";
import CourseTable from "@/components/CourseTable.vue";
import GraphCanvas from "@/components/GraphCanvas.vue";
import CustomCourseModal from "@/components/CustomCourseModal.vue";
import { useCourseLocate } from "@/composables/useCourseLocate";
import { useToast } from "@/composables/useToast";

const route = useRoute();
const router = useRouter();
const courseStore = useCourseStore();
const user = useUserStore();
const ui = useUiStore();
const { locate } = useCourseLocate();
const { showToast } = useToast();

const graphRef = ref(null);
const customOpen = ref(false);
const view = computed(() => (route.query.view === "table" ? "table" : "graph"));
const list = computed(() =>
  getFilteredTableCourses(courseStore.courses, {
    query: ui.query,
    filters: ui.filters,
    sortBy: ui.sortBy
  })
);
const graphCourseIds = computed(() => {
  const graph = buildCurriculumGraph(courseStore.courses, user.major);
  return graph.items.filter((item) => item.courseId).map((item) => item.courseId);
});

function toggleView() {
  router.replace({ name: "search", query: { view: view.value === "graph" ? "table" : "graph" } });
}
function resetView() {
  graphRef.value?.resetView();
}
function removeCustomCourse(id) {
  const course = courseStore.courseById(id);
  const error = courseStore.removeCustom(id);
  if (error) {
    showToast(error, "warn");
    return;
  }
  showToast(`已删除自定义课程《${course?.name || ""}》`, "info");
}

function openGraphNode(node) {
  if (node.courseId) {
    ui.openCourse(node.courseId);
  } else {
    ui.openPlanCourse(node.uid, node.moduleName);
  }
}
</script>

<template>
  <div class="flex flex-col lg:flex-row gap-4 items-start">
    <SearchSidebar :view="view" @toggle-view="toggleView" />

    <section
      class="flex-1 min-w-0 w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
    >
      <div
        class="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60"
      >
        <div class="flex items-center gap-2">
          <span
            class="px-2.5 py-1 rounded-lg text-xs font-semibold"
            :class="view === 'graph' ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'"
            >当前为{{ view === "graph" ? "树状视图" : "常规视图" }}</span
          >
          <span v-if="view === 'graph'" class="text-xs text-slate-500 hidden sm:inline">
            按 8 个学期分列展示培养计划课程 · 箭头表示先修关系 · 下方为通识与思政课程路径
          </span>
          <span v-else class="text-xs text-slate-500">共 {{ list.length }} 门课程</span>
        </div>
        <div v-if="view === 'table'" class="flex items-center gap-2">
          <button
            class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
            @click="customOpen = true"
          >
            <Plus class="w-3.5 h-3.5" />
            自定义添加课程
          </button>
        </div>
        <div v-if="view === 'graph'" class="flex items-center gap-1.5">
          <button
            class="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            title="缩小"
            @click="ui.zoomOut()"
          >
            <ZoomOut class="w-3.5 h-3.5" />
          </button>
          <button
            class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-600"
            @click="resetView"
          >
            重置视图
          </button>
          <button
            class="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            title="放大"
            @click="ui.zoomIn()"
          >
            <ZoomIn class="w-3.5 h-3.5" />
          </button>
          <button
            class="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            title="恢复默认"
            @click="resetView"
          >
            <RotateCcw class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <GraphCanvas v-if="view === 'graph'" ref="graphRef" @open="openGraphNode" />
      <CourseTable
        v-else
        :list="list"
        :located-id="ui.locatedCourseId"
        :graph-ids="graphCourseIds"
        @open="ui.openCourse"
        @locate="(id, mode) => locate(id, mode)"
        @remove-custom="removeCustomCourse"
      />
    </section>

    <CustomCourseModal v-if="customOpen" @close="customOpen = false" />
  </div>
</template>
