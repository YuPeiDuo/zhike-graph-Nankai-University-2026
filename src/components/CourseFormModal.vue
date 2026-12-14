<script setup>
import { computed, reactive, ref } from "vue";
import { Plus, Trash2, X } from "lucide-vue-next";
import { useCourseStore } from "@/stores/courses";
import { CATEGORY_OPTIONS, MODULE_OPTIONS, STATUS_META } from "@/data/courses";
import { useToast } from "@/composables/useToast";

const props = defineProps({
  courseId: { type: String, default: null }
});
const emit = defineEmits(["close"]);

const courseStore = useCourseStore();
const { showToast } = useToast();

const course = computed(() => (props.courseId ? courseStore.courseById(props.courseId) : null));
const editing = computed(() => Boolean(props.courseId));

const form = reactive({
  name: course.value?.name || "",
  code: course.value?.code || "",
  credits: course.value?.credits ?? 2,
  teacher: course.value?.teacher || "",
  ta: course.value?.ta || "",
  categoryKey: course.value?.categoryKey || "majorRequired",
  moduleKey: course.value?.moduleKey || "majorRequired",
  status: course.value?.status || "in_progress",
  score: course.value?.score ?? "",
  semester: course.value?.semester || 1,
  weekStart: course.value?.weekStart ?? 1,
  weekEnd: course.value?.weekEnd ?? 16
});

const slots = ref(
  (course.value?.schedule || []).length
    ? course.value.schedule.map((slot) => ({ ...slot }))
    : [{ day: 1, start: 1, span: 2 }]
);
const prereqRows = ref(
  (course.value?.prereqs || []).length ? course.value.prereqs.map((id) => ({ id })) : [{ id: "" }]
);
const error = ref("");

const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const periods = Array.from({ length: 14 }, (_, i) => i + 1);
const spans = [1, 2, 3];
const statusOptions = ["mastered", "in_progress", "failed", "pending"];
const semesterOptions = Array.from({ length: 8 }, (_, i) => i + 1);
const weekOptions = Array.from({ length: 20 }, (_, i) => i + 1);

const needsScore = computed(() => ["mastered", "failed"].includes(form.status));

function addSlot() {
  slots.value.push({ day: 1, start: 1, span: 2 });
}

function removeSlot(index) {
  slots.value.splice(index, 1);
}

function prereqOptions(index) {
  const selectedByOthers = new Set(prereqRows.value.filter((_, i) => i !== index).map((row) => row.id));
  return courseStore.courses.filter((item) => item.id !== props.courseId && !selectedByOthers.has(item.id));
}

function addPrereqRow() {
  if (prereqRows.value.length >= 9) return;
  prereqRows.value.push({ id: "" });
}

function removePrereqRow(index) {
  if (prereqRows.value.length <= 1) {
    prereqRows.value = [{ id: "" }];
    return;
  }
  prereqRows.value.splice(index, 1);
}

function submit() {
  error.value = "";
  const payload = {
    name: form.name,
    code: form.code,
    credits: form.credits,
    teacher: form.teacher,
    ta: form.ta,
    categoryKey: form.categoryKey,
    moduleKey: form.moduleKey,
    semester: form.semester,
    status: form.status,
    score: needsScore.value ? form.score : "",
    weekStart: form.weekStart,
    weekEnd: form.weekEnd,
    slots: slots.value.map((slot) => ({ ...slot })),
    prereqs: prereqRows.value.map((row) => row.id).filter(Boolean)
  };

  if (editing.value) {
    const message = courseStore.update(props.courseId, payload);
    if (message) {
      error.value = message;
      return;
    }
    showToast(`已保存课程《${form.name.trim()}》`, "success");
  } else {
    const result = courseStore.add(payload);
    if (result.error) {
      error.value = result.error;
      return;
    }
    showToast(`已添加课程《${result.course.name}》`, "success");
  }
  emit("close");
}

function removeCourse() {
  if (!course.value) return;
  if (!window.confirm(`确定删除《${course.value.name}》吗？相关备注和任务也会一并删除。`)) return;
  const message = courseStore.remove(props.courseId);
  if (message) {
    error.value = message;
    return;
  }
  showToast(`已删除课程《${course.value.name}》`, "info");
  emit("close");
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    @click.self="emit('close')"
  >
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
        <div>
          <h3 class="text-base font-bold text-slate-900">{{ editing ? "编辑课程" : "添加课程" }}</h3>
          <p class="text-xs text-slate-500 mt-0.5">
            {{
              editing
                ? "修改后保存，课程检索、培养计划与课表会同步更新"
                : "课程会按所选学期加入培养计划与知识图谱"
            }}
          </p>
        </div>
        <button class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" @click="emit('close')">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="px-6 py-4 space-y-3.5 max-h-[74vh] overflow-y-auto">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-name">课程名称</label>
            <input
              id="course-name"
              v-model="form.name"
              type="text"
              placeholder="例如：数据结构"
              class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-code">课程代码</label>
            <input
              id="course-code"
              v-model="form.code"
              type="text"
              placeholder="例如：SE201"
              class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-category"
              >课程类别</label
            >
            <select
              id="course-category"
              v-model="form.categoryKey"
              class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="item in CATEGORY_OPTIONS" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-module"
              >课程类型</label
            >
            <select
              id="course-module"
              v-model="form.moduleKey"
              class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="item in MODULE_OPTIONS" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-status"
              >修读状态</label
            >
            <select
              id="course-status"
              v-model="form.status"
              class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="status in statusOptions" :key="status" :value="status">
                {{ STATUS_META[status].label }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-semester"
              >开设学期</label
            >
            <select
              id="course-semester"
              v-model.number="form.semester"
              class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="sem in semesterOptions" :key="sem" :value="sem">第 {{ sem }} 学期</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-credits">学分</label>
            <input
              id="course-credits"
              v-model.number="form.credits"
              type="number"
              min="0.5"
              max="20"
              step="0.5"
              class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div v-if="needsScore">
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-score"
              >成绩{{ form.status === "mastered" ? "（必填）" : "" }}</label
            >
            <input
              id="course-score"
              v-model.number="form.score"
              type="number"
              min="0"
              max="100"
              step="0.5"
              placeholder="0-100"
              class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-teacher"
              >任课教师（选填）</label
            >
            <input
              id="course-teacher"
              v-model="form.teacher"
              type="text"
              placeholder="例如：张老师"
              class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="course-ta"
              >助教（选填）</label
            >
            <input
              id="course-ta"
              v-model="form.ta"
              type="text"
              placeholder="例如：李助教"
              class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1">
            <div class="text-xs font-semibold text-slate-700">上课时间</div>
            <button
              class="px-2 py-1 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100 text-[11px] font-medium flex items-center gap-1 transition"
              title="添加时间段"
              @click="addSlot"
            >
              <Plus class="w-3 h-3" />
              添加时间段
            </button>
          </div>
          <div
            v-for="(slot, index) in slots"
            :key="index"
            class="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 mb-2"
          >
            <select
              v-model.number="slot.day"
              class="px-2 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="(label, dayIndex) in days" :key="label" :value="dayIndex + 1">
                {{ label }}
              </option>
            </select>
            <select
              v-model.number="slot.start"
              class="px-2 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="p in periods" :key="p" :value="p">第 {{ p }} 节开始</option>
            </select>
            <select
              v-model.number="slot.span"
              class="px-2 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="s in spans" :key="s" :value="s">连续 {{ s }} 节</option>
            </select>
            <button
              class="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200"
              title="删除该时间段"
              @click="removeSlot(index)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
          <p v-if="!slots.length" class="text-[11px] text-slate-400">
            暂无上课时间；修读状态为「在修」时至少需要一个时间段。
          </p>
          <p class="text-[11px] text-slate-400">
            状态为「在修」时，以上时间段会在所设周数内加入「我的课表」，时间冲突会保存失败。
          </p>
        </div>

        <div>
          <div class="text-xs font-semibold text-slate-700 mb-1">周数</div>
          <div class="grid grid-cols-2 gap-3">
            <label class="block">
              <span class="block text-[11px] text-slate-500 mb-1">起始周数</span>
              <select
                v-model.number="form.weekStart"
                class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option v-for="week in weekOptions" :key="week" :value="week">第 {{ week }} 周</option>
              </select>
            </label>
            <label class="block">
              <span class="block text-[11px] text-slate-500 mb-1">结束周数</span>
              <select
                v-model.number="form.weekEnd"
                class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option v-for="week in weekOptions" :key="week" :value="week">第 {{ week }} 周</option>
              </select>
            </label>
          </div>
        </div>

        <div>
          <div class="text-xs font-semibold text-slate-700 mb-1">先修关系</div>
          <div
            v-for="(row, index) in prereqRows"
            :key="index"
            class="grid grid-cols-[auto_1fr_auto_auto] items-center gap-2 mb-2"
          >
            <span class="text-xs text-slate-600 whitespace-nowrap">先修关系{{ index + 1 }}</span>
            <select v-model="row.id" class="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs">
              <option value="">不设置</option>
              <option v-for="item in prereqOptions(index)" :key="item.id" :value="item.id">
                {{ item.name }}（{{ item.code }}）
              </option>
            </select>
            <button
              v-if="index === 0"
              class="px-2 py-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100 disabled:opacity-40"
              :disabled="prereqRows.length >= 9"
              title="添加先修关系"
              @click="addPrereqRow"
            >
              <Plus class="w-3.5 h-3.5" />
            </button>
            <button
              v-if="index > 0"
              class="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200"
              title="移除先修关系"
              @click="removePrereqRow(index)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
            <span v-else></span>
          </div>
          <p class="text-[11px] text-slate-400">
            最多设置 9 个先修课程，不能重复、不能选择课程自身，也不能形成循环；先修关系也可以在「课程检索 ·
            树状视图」中点击课程修改。
          </p>
        </div>

        <p v-if="error" class="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {{ error }}
        </p>
      </div>

      <div class="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          v-if="editing"
          class="px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-medium text-rose-600 hover:bg-rose-100"
          @click="removeCourse"
        >
          删除课程
        </button>
        <span v-else></span>
        <div class="flex items-center gap-2">
          <button
            class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-100"
            @click="emit('close')"
          >
            取消
          </button>
          <button
            class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            @click="submit"
          >
            {{ editing ? "保存修改" : "添加课程" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
