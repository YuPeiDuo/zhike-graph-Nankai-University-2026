<script setup>
import { ref } from "vue";
import { X, Plus } from "lucide-vue-next";
import { useCourseStore } from "@/stores/courses";
import { useToast } from "@/composables/useToast";

const emit = defineEmits(["close"]);
const courseStore = useCourseStore();
const { showToast } = useToast();

const name = ref("");
const categoryKey = ref("majorRequired");
const status = ref("in_progress");
const credits = ref(2);
const day = ref(1);
const start = ref(1);
const span = ref(2);
const error = ref("");

const categories = [
  { value: "majorRequired", label: "专业必修" },
  { value: "generalRequired", label: "通识必修" },
  { value: "majorElective", label: "专业选修" },
  { value: "generalElective", label: "通识选修" }
];
const statuses = [
  { value: "mastered", label: "已修" },
  { value: "in_progress", label: "在修" },
  { value: "pending", label: "未修" },
  { value: "failed", label: "需巩固" }
];
const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const periods = Array.from({ length: 14 }, (_, i) => i + 1);
const spans = [1, 2, 3];

function submit() {
  error.value = "";
  const result = courseStore.addCustom({
    name: name.value,
    categoryKey: categoryKey.value,
    status: status.value,
    credits: credits.value,
    day: day.value,
    start: start.value,
    span: span.value
  });
  if (result.error) {
    error.value = result.error;
    return;
  }
  showToast(
    status.value === "in_progress"
      ? `已添加《${result.course.name}》并加入我的课表`
      : `已添加自定义课程《${result.course.name}》`,
    "success"
  );
  emit("close");
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    @click.self="emit('close')"
  >
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900">自定义添加课程</h3>
          <p class="text-xs text-slate-500 mt-0.5">仅显示在课程检索与我的课表中，不进入培养计划与图谱</p>
        </div>
        <button class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" @click="emit('close')">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="px-6 py-4 space-y-3.5 max-h-[70vh] overflow-y-auto">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1" for="custom-name">课程名称</label>
          <input
            id="custom-name"
            v-model="name"
            type="text"
            placeholder="例如：学术英语写作"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="custom-category"
              >课程类别</label
            >
            <select
              id="custom-category"
              v-model="categoryKey"
              class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="item in categories" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="custom-status"
              >修读状态</label
            >
            <select
              id="custom-status"
              v-model="status"
              class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="item in statuses" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1" for="custom-credits">学分</label>
          <input
            id="custom-credits"
            v-model.number="credits"
            type="number"
            min="0.5"
            max="10"
            step="0.5"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <div class="text-xs font-semibold text-slate-700 mb-1">上课时间</div>
          <div class="grid grid-cols-3 gap-2">
            <select
              v-model.number="day"
              class="px-2 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="(label, index) in days" :key="label" :value="index + 1">
                {{ label }}
              </option>
            </select>
            <select
              v-model.number="start"
              class="px-2 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="p in periods" :key="p" :value="p">第 {{ p }} 节开始</option>
            </select>
            <select
              v-model.number="span"
              class="px-2 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option v-for="s in spans" :key="s" :value="s">连续 {{ s }} 节</option>
            </select>
          </div>
          <p class="text-[11px] text-slate-400 mt-1.5">
            状态为「在修」时会按这个时间加入我的课表；若与已有课程时间重合会提示冲突并创建失败。
          </p>
        </div>

        <p v-if="error" class="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {{ error }}
        </p>
      </div>

      <div class="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
        <button
          class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-100"
          @click="emit('close')"
        >
          取消
        </button>
        <button
          class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
          @click="submit"
        >
          <Plus class="w-3.5 h-3.5" />
          创建课程
        </button>
      </div>
    </div>
  </div>
</template>
