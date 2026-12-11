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
const { query, tableMajor, sortBy } = storeToRefs(ui);

const isGraph = computed(() => props.view === "graph");
const reqAll = computed({
  get: () => ui.filters.reqMajor && ui.filters.reqGeneral,
  set: (value) => {
    ui.filters.reqMajor = value;
    ui.filters.reqGeneral = value;
  }
});
const elecAll = computed({
  get: () => ui.filters.elecMajor && ui.filters.elecGeneral,
  set: (value) => {
    ui.filters.elecMajor = value;
    ui.filters.elecGeneral = value;
  }
});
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
      <div class="space-y-3.5 pt-1 border-t border-slate-100 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1" for="graph-major-select">选择专业</label>
          <p class="text-[11px] text-slate-400 mb-1.5">默认只展示当前专业相关课程，避免节点过多过乱</p>
          <select
            id="graph-major-select"
            v-model="ui.graphMajor"
            class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            @change="ui.locatedCourseId = null"
          >
            <option value="软件工程">软件工程</option>
            <option value="人工智能">人工智能</option>
            <option value="计算机科学与技术">计算机科学与技术</option>
          </select>
        </div>

        <div class="space-y-2 pt-1 border-t border-slate-100">
          <label class="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
            <input v-model="ui.showPE" type="checkbox" class="rounded text-blue-600" />
            <span>展示体育课程</span>
          </label>
          <label class="flex items-center gap-2 font-medium text-indigo-700 cursor-pointer">
            <input v-model="ui.enhancedVisual" type="checkbox" class="rounded text-indigo-600" />
            <span>增强可视效果</span>
          </label>
        </div>

        <div class="pt-2 border-t border-slate-100 space-y-2">
          <div class="font-semibold text-slate-700">状态图例</div>
          <div class="space-y-1.5 text-[11px] text-slate-600">
            <div class="flex items-center gap-2">
              <span
                class="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white inline-flex items-center justify-center"
                ><Check class="w-2.5 h-2.5"
              /></span>
              <span>已掌握（绿色实心）</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3.5 h-3.5 rounded-full bg-blue-500 inline-block"></span
              ><span>学习中（蓝色节点）</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3.5 h-3.5 rounded-full bg-white border-2 border-blue-500 inline-block"></span
              ><span>可以学习（白底蓝边）</span>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="w-3.5 h-3.5 rounded-full bg-slate-200 inline-flex items-center justify-center text-[9px]"
                >🔒</span
              ><span>尚未解锁（灰色带锁）</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3.5 h-3.5 rounded-full bg-amber-400 inline-block"></span
              ><span>推荐下一门（黄色高亮）</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3.5 h-3.5 rounded-full bg-rose-500 inline-block"></span
              ><span>挂科或需巩固（红色提示）</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="space-y-3 pt-1 border-t border-slate-100 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1.5" for="table-major-select">专业</label>
          <select
            id="table-major-select"
            v-model="tableMajor"
            class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
          >
            <option value="全部专业">全部专业</option>
            <option value="软件工程">软件工程</option>
            <option value="人工智能">人工智能</option>
            <option value="计算机科学与技术">计算机科学与技术</option>
          </select>
        </div>

        <div class="space-y-2">
          <div class="font-semibold text-slate-700">筛选课程</div>
          <div class="space-y-1.5">
            <label class="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
              <input v-model="reqAll" type="checkbox" class="rounded text-blue-600" />
              <span>必修课程</span>
            </label>
            <div class="pl-5 space-y-1 text-slate-600">
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="ui.filters.reqMajor" type="checkbox" class="rounded text-blue-600" />
                <span>专业必修</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="ui.filters.reqGeneral" type="checkbox" class="rounded text-blue-600" />
                <span>通识必修</span>
              </label>
            </div>
          </div>

          <div class="space-y-1.5 pt-1">
            <label class="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
              <input v-model="elecAll" type="checkbox" class="rounded text-blue-600" />
              <span>选修课程</span>
            </label>
            <div class="pl-5 space-y-1 text-slate-600">
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="ui.filters.elecMajor" type="checkbox" class="rounded text-blue-600" />
                <span>专业选修</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="ui.filters.elecGeneral" type="checkbox" class="rounded text-blue-600" />
                <span>通识选修 / e课</span>
              </label>
            </div>
          </div>

          <label class="flex items-center gap-2 font-medium text-slate-700 pt-1 cursor-pointer">
            <input v-model="ui.filters.other" type="checkbox" class="rounded text-blue-600" />
            <span>其他课程（体育等）</span>
          </label>

          <label
            class="flex items-center gap-2 font-medium text-emerald-700 pt-1 border-t border-slate-100 cursor-pointer"
          >
            <input v-model="ui.filters.onlyMastered" type="checkbox" class="rounded text-emerald-600" />
            <span>仅看已修课程</span>
          </label>
        </div>

        <div class="pt-2 border-t border-slate-100">
          <label class="block font-semibold text-slate-700 mb-1.5" for="table-sort-select">排序方式</label>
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
      </div>
    </template>
  </aside>
</template>
