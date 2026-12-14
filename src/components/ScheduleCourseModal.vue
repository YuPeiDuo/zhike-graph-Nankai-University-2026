<script setup>
import { computed, ref } from "vue";
import { Plus, Trash2, X } from "lucide-vue-next";
import { useCourseStore } from "@/stores/courses";
import { useUiStore } from "@/stores/ui";
import { useToast } from "@/composables/useToast";

const props = defineProps({
  courseId: { type: String, required: true },
  week: { type: Number, required: true }
});
const emit = defineEmits(["close"]);

const courseStore = useCourseStore();
const ui = useUiStore();
const { showToast } = useToast();

const course = computed(() => courseStore.courseById(props.courseId));
const weekStart = ref(course.value?.weekStart ?? 1);
const weekEnd = ref(course.value?.weekEnd ?? 16);
const slots = ref(
  (course.value?.schedule || []).length
    ? course.value.schedule.map((slot) => ({ ...slot }))
    : [{ day: 1, start: 1, span: 2 }]
);
const error = ref("");

const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const periods = Array.from({ length: 14 }, (_, i) => i + 1);
const spans = [1, 2, 3];

const skippedWeeks = computed(() => [...(course.value?.skipWeeks || [])].sort((a, b) => a - b));

function addSlot() {
  slots.value.push({ day: 1, start: 1, span: 2 });
}

function removeSlot(index) {
  if (slots.value.length <= 1) return;
  slots.value.splice(index, 1);
}

function save() {
  error.value = "";
  const message = courseStore.updateSchedule(props.courseId, {
    weekStart: weekStart.value,
    weekEnd: weekEnd.value,
    slots: slots.value.map((slot) => ({ ...slot }))
  });
  if (message) {
    error.value = message;
    return;
  }
  showToast(`已保存《${course.value.shortName}》的上课时间（对所有周生效）`, "success");
  emit("close");
}

function removeThisWeek() {
  const message = courseStore.skipWeek(props.courseId, props.week);
  if (message) {
    showToast(message, "warn");
    return;
  }
  showToast(`已在第 ${props.week} 周移除《${course.value.shortName}》`, "info");
  emit("close");
}

function restoreWeek(week) {
  const message = courseStore.restoreWeek(props.courseId, week);
  if (message) {
    showToast(message, "warn");
    return;
  }
  showToast(`已恢复第 ${week} 周`, "success");
}

function editNote() {
  emit("close");
  ui.openNote(props.courseId);
}
</script>

<template>
  <div
    v-if="course"
    class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    @click.self="emit('close')"
  >
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
        <div>
          <h3 class="text-base font-bold text-slate-900">{{ course.name }}</h3>
          <p class="text-xs text-slate-500 mt-0.5">
            当前查看第 {{ week }} 周 · 课程周数第 {{ course.weekStart || 1 }}-{{ course.weekEnd || 20 }} 周
          </p>
        </div>
        <button class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" @click="emit('close')">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="px-6 py-4 space-y-3.5 max-h-[70vh] overflow-y-auto">
        <div>
          <div class="text-xs font-semibold text-slate-700 mb-1">周数</div>
          <div class="grid grid-cols-2 gap-3">
            <label class="block">
              <span class="block text-[11px] text-slate-500 mb-1">起始周数</span>
              <input
                v-model.number="weekStart"
                type="number"
                min="1"
                max="20"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
            <label class="block">
              <span class="block text-[11px] text-slate-500 mb-1">结束周数</span>
              <input
                v-model.number="weekEnd"
                type="number"
                min="1"
                max="20"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1">
            <div class="text-xs font-semibold text-slate-700">上课时间（对所有周生效）</div>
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
              class="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 disabled:opacity-30 disabled:cursor-not-allowed"
              :disabled="slots.length <= 1"
              title="删除该时间段"
              @click="removeSlot(index)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
          <p class="text-[11px] text-slate-400">
            保存后会更新该课程所有周的上课时间，并校验与其他在修课程的时间冲突。
          </p>
        </div>

        <div v-if="skippedWeeks.length">
          <div class="text-xs font-semibold text-slate-700 mb-1">已移除的周</div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="skipWeekItem in skippedWeeks"
              :key="skipWeekItem"
              class="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 hover:border-blue-300 hover:text-blue-600"
              @click="restoreWeek(skipWeekItem)"
            >
              第 {{ skipWeekItem }} 周 · 恢复
            </button>
          </div>
        </div>

        <p v-if="error" class="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {{ error }}
        </p>
      </div>

      <div
        class="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2"
      >
        <button
          class="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-100"
          @click="editNote"
        >
          编辑备注
        </button>
        <div class="flex items-center gap-2">
          <button
            class="px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-medium text-rose-600 hover:bg-rose-100"
            @click="removeThisWeek"
          >
            在本周移除
          </button>
          <button
            class="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            @click="save"
          >
            保存更改
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
