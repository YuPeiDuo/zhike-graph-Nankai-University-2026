<script setup>
import { computed, reactive, watch } from "vue";
import { Trash2 } from "lucide-vue-next";
import { useTaskStore } from "@/stores/tasks";
import { useCourseStore } from "@/stores/courses";
import { useUiStore } from "@/stores/ui";
import { getTaskSummary } from "@/services/tasks";
import { datePeriod, diffDays, localDateString } from "@/services/utils";
import { useToast } from "@/composables/useToast";

const taskStore = useTaskStore();
const courseStore = useCourseStore();
const courseOptions = computed(() => courseStore.courses);
const ui = useUiStore();
const { showToast } = useToast();

const filters = [
  { key: "all", label: "全部任务" },
  { key: "week", label: "本周截止" },
  { key: "month", label: "本月截止" },
  { key: "done", label: "已完成" }
];

const form = reactive({
  courseId: courseStore.courses[0]?.id || "",
  title: "",
  dueDate: localDateString(),
  priority: "medium",
  note: ""
});

watch(
  courseOptions,
  (list) => {
    if (!list.some((course) => course.id === form.courseId)) {
      form.courseId = list[0]?.id || "";
    }
  },
  { immediate: true }
);

const summary = computed(() =>
  getTaskSummary(taskStore.tasks, { courseFilter: ui.taskCourseFilter, filter: ui.taskFilter })
);
const today = localDateString();

const priorityLabel = { high: "高优先级", medium: "中优先级", low: "低优先级" };

function dueTag(task) {
  if (task.done) return { text: "已完成", cls: "bg-emerald-100 text-emerald-700" };
  const days = diffDays(task.dueDate);
  if (days < 0)
    return { text: `已逾期 ${Math.abs(days)} 天`, cls: "bg-rose-100 text-rose-700 font-semibold" };
  if (datePeriod(task.dueDate, "week"))
    return { text: `本周截止 · 剩${days}天`, cls: "bg-amber-100 text-amber-800 font-semibold" };
  return { text: `剩余 ${days} 天`, cls: "bg-slate-100 text-slate-600" };
}

function submit() {
  const error = taskStore.add({ ...form });
  if (error) {
    showToast(error, "warn");
    return;
  }
  showToast("已添加课程任务提醒", "success");
  form.title = "";
  form.note = "";
}

function remove(task) {
  taskStore.remove(task.id);
  showToast("已删除任务", "info");
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-slate-900">课程任务与截止提醒</h1>
        <p class="text-xs text-slate-500 mt-0.5">
          当前参考日期：{{ today }} · 本周待办
          <strong class="text-rose-600">{{ summary.weekCount }}</strong> 项，本月待办
          <strong class="text-blue-600">{{ summary.monthCount }}</strong> 项
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="item in filters"
          :key="item.key"
          class="px-3 py-1.5 rounded-lg text-xs font-medium transition"
          :class="
            ui.taskFilter === item.key
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          "
          @click="ui.taskFilter = item.key"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <form
        class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3.5 h-fit"
        @submit.prevent="submit"
      >
        <h2 class="text-sm font-semibold text-slate-900">新建任务提醒</h2>
        <div>
          <label class="block text-xs text-slate-500 mb-1" for="task-course-id">关联课程</label>
          <select
            id="task-course-id"
            v-model="form.courseId"
            :disabled="!courseOptions.length"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white disabled:bg-slate-50"
          >
            <option v-if="!courseOptions.length" value="">暂无课程，请先添加课程</option>
            <option v-for="course in courseOptions" :key="course.id" :value="course.id">
              {{ course.code }} · {{ course.shortName }}
            </option>
          </select>
          <p v-if="!courseOptions.length" class="mt-1 text-[11px] text-amber-600">
            关联课程必须选择已有课程，请先到「课程检索」或「培养计划」中添加课程。
          </p>
        </div>
        <div>
          <label class="block text-xs text-slate-500 mb-1" for="task-title">任务内容</label>
          <input
            id="task-title"
            v-model="form.title"
            type="text"
            required
            placeholder="例如：提交实验报告 / 准备课堂展示"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs text-slate-500 mb-1" for="task-due">截止日期</label>
            <input
              id="task-due"
              v-model="form.dueDate"
              type="date"
              required
              class="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label class="block text-xs text-slate-500 mb-1" for="task-priority">优先级</label>
            <select
              id="task-priority"
              v-model="form.priority"
              class="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="high">高优先级</option>
              <option value="medium">中优先级</option>
              <option value="low">低优先级</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs text-slate-500 mb-1" for="task-note">备注说明（可选）</label>
          <input
            id="task-note"
            v-model="form.note"
            type="text"
            placeholder="提交平台、格式要求等..."
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
        <button
          type="submit"
          :disabled="!courseOptions.length"
          class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold transition"
        >
          添加提醒
        </button>
      </form>

      <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-slate-900">任务清单 ({{ summary.filtered.length }})</h2>
          <select
            v-model="ui.taskCourseFilter"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="all">全部课程</option>
            <option v-for="course in courseOptions" :key="course.id" :value="course.id">
              {{ course.shortName }}
            </option>
          </select>
        </div>
        <div class="space-y-2.5">
          <p v-if="!summary.filtered.length" class="py-12 text-center text-xs text-slate-400">
            当前筛选下暂无任务
          </p>
          <div
            v-for="task in summary.filtered"
            :key="task.id"
            class="p-3.5 rounded-xl border flex items-start justify-between gap-3"
            :class="task.done ? 'bg-slate-50 border-slate-100 opacity-70' : 'bg-white border-slate-200/80'"
          >
            <div class="flex items-start gap-3 min-w-0">
              <input
                type="checkbox"
                :checked="task.done"
                class="mt-1 rounded text-blue-600 cursor-pointer"
                @change="taskStore.toggle(task.id)"
              />
              <div class="min-w-0">
                <div
                  class="text-xs font-semibold"
                  :class="task.done ? 'line-through text-slate-400' : 'text-slate-900'"
                >
                  {{ task.title }}
                </div>
                <div class="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500">
                  <button
                    class="text-blue-600 hover:underline font-medium"
                    @click="ui.openCourse(task.courseId)"
                  >
                    {{ courseStore.courseById(task.courseId)?.shortName || task.courseId }}
                  </button>
                  <span>截止：{{ task.dueDate }}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px]" :class="dueTag(task).cls">{{
                    dueTag(task).text
                  }}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600">{{
                    priorityLabel[task.priority] || "中优先级"
                  }}</span>
                </div>
                <div v-if="task.note" class="text-[11px] text-slate-400 mt-1">{{ task.note }}</div>
              </div>
            </div>
            <button
              class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
              title="删除"
              @click="remove(task)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
