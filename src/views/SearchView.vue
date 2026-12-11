<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-vue-next";
import { useCourseStore } from "@/stores/courses";
import { useUiStore } from "@/stores/ui";
import { getFilteredTableCourses } from "@/services/courses";
import SearchSidebar from "@/components/SearchSidebar.vue";
import CourseTable from "@/components/CourseTable.vue";
import GraphCanvas from "@/components/GraphCanvas.vue";
import { useCourseLocate } from "@/composables/useCourseLocate";

const route = useRoute();
const router = useRouter();
const courseStore = useCourseStore();
const ui = useUiStore();
const { locate } = useCourseLocate();

const graphRef = ref(null);
const view = computed(() => (route.query.view === "table" ? "table" : "graph"));
const list = computed(() =>
  getFilteredTableCourses(courseStore.courses, {
    query: ui.query,
    filters: ui.filters,
    tableMajor: ui.tableMajor,
    sortBy: ui.sortBy
  })
);

function toggleView() {
  router.replace({ name: "search", query: { view: view.value === "graph" ? "table" : "graph" } });
}
function resetView() {
  graphRef.value?.resetView();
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
          <span v-if="view === 'graph'" class="text-xs text-slate-500 hidden sm:inline"
            >有向课程知识图谱 · 箭头由先修指向后续课程 · 点击节点查看详情</span
          >
          <span v-else class="text-xs text-slate-500">共 {{ list.length }} 门课程</span>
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

      <GraphCanvas v-if="view === 'graph'" ref="graphRef" @open="ui.openCourse" />
      <CourseTable
        v-else
        :list="list"
        :located-id="ui.locatedCourseId"
        @open="ui.openCourse"
        @locate="(id, mode) => locate(id, mode)"
      />
    </section>
  </div>
</template>
