<script setup>
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { Search, Table2, Network, Check } from "lucide-vue-next";
import { useUiStore } from "@/stores/ui";

const props = defineProps({
  view: { type: String, default: "graph" }
});
const emit = defineEmits(["toggle-view"]);

const ui = useUiStore();
const { query, sortBy } = storeToRefs(ui);

const isGraph = computed(() => props.view === "graph");
const requiredChecked = computed(() => ui.filters.reqMajor && ui.filters.reqGeneral);
const electiveChecked = computed(() => ui.filters.elecMajor && ui.filters.elecGeneral);

function toggleGroup(group, checked) {
  if (group === "required") {
    ui.filters.reqMajor = checked;
    ui.filters.reqGeneral = checked;
  } else {
    ui.filters.elecMajor = checked;
    ui.filters.elecGeneral = checked;
  }
}
</script>

<template>
  <aside
    class="w-full lg:w-64 shrink-0 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-4"
  >
    <button
      class="w-full py-2.5 px-3 rounded-xl bg-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 hover:bg-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition"
      @click="emit('toggle-view')"
    >
      <component :is="isGraph ? Table2 : Network" class="w-4 h-4" />
      <span>点此切换{{ isGraph ? "常规视图" : "树状视图" }}</span>
    </button>

    <div>
      <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="course-search-input"
        >搜索课程</label
      >
      <div class="relative">
        <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          id="course-search-input"
          v-model="query"
          type="text"
          placeholder="编号 / 课程名 / 教师..."
          class="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>

    <template v-if="isGraph">
      <div class="pt-1 border-t border-slate-100 space-y-2 text-xs">
        <div class="font-semibold text-slate-700">状态图例</div>
        <div class="space-y-1.5 text-[11px] text-slate-600">
          <div class="flex items-center gap-2">
            <span
              class="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white inline-flex items-center justify-center"
            >
              <Check class="w-2.5 h-2.5" />
            </span>
            <span>已修（绿色实心）</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-3.5 h-3.5 rounded-full bg-blue-500 inline-block"></span>
            <span>在修（蓝色节点）</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-3.5 h-3.5 rounded-full bg-rose-500 inline-block"></span>
            <span>需巩固（红色提示）</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-3.5 h-3.5 rounded-full bg-white border-2 border-slate-300 inline-block"></span>
            <span>未修（白色节点）</span>
          </div>
          <div class="flex items-center gap-2">
            <span
              class="w-3.5 h-3.5 rounded-full border-2 border-dashed border-slate-400 inline-block"
            ></span>
            <span>通识 / 思政课程（虚线边框）</span>
          </div>
        </div>
        <p class="text-[11px] text-slate-400 leading-relaxed pt-1">
          图谱按 8 个学期分列，箭头表示课程之间的先修关系；下方单独一条路径展示通识与思政课程，互不连边。点击任意课程可查看先修、后续并切换状态。
        </p>
      </div>
    </template>

    <template v-else>
      <div class="space-y-1.5 pt-1 border-t border-slate-100 text-xs">
        <div class="font-semibold text-slate-700 mb-1">筛选课程</div>

        <label class="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            class="rounded text-blue-600"
            :checked="requiredChecked"
            @change="toggleGroup('required', $event.target.checked)"
          />
          <span>必修课程</span>
        </label>
        <div class="pl-5 space-y-1.5">
          <label class="flex items-center gap-2 font-medium text-slate-600 cursor-pointer">
            <input v-model="ui.filters.reqMajor" type="checkbox" class="rounded text-blue-600" />
            <span>专业必修</span>
          </label>
          <label class="flex items-center gap-2 font-medium text-slate-600 cursor-pointer">
            <input v-model="ui.filters.reqGeneral" type="checkbox" class="rounded text-blue-600" />
            <span>通识必修</span>
          </label>
        </div>

        <label class="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            class="rounded text-blue-600"
            :checked="electiveChecked"
            @change="toggleGroup('elective', $event.target.checked)"
          />
          <span>选修课程</span>
        </label>
        <div class="pl-5 space-y-1.5">
          <label class="flex items-center gap-2 font-medium text-slate-600 cursor-pointer">
            <input v-model="ui.filters.elecMajor" type="checkbox" class="rounded text-blue-600" />
            <span>专业选修</span>
          </label>
          <label class="flex items-center gap-2 font-medium text-slate-600 cursor-pointer">
            <input v-model="ui.filters.elecGeneral" type="checkbox" class="rounded text-blue-600" />
            <span>通识选修</span>
          </label>
        </div>
      </div>

      <div class="pt-2 border-t border-slate-100">
        <label class="block font-semibold text-slate-700 mb-1.5 text-xs" for="table-sort-select"
          >排序方式</label
        >
        <select
          id="table-sort-select"
          v-model="sortBy"
          class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
        >
          <option value="code">按课程编号</option>
          <option value="name">按名称首字母</option>
          <option value="college">按开课学院</option>
          <option value="semester">按开课学期</option>
        </select>
      </div>
    </template>
  </aside>
</template>
