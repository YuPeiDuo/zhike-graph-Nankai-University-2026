<script setup>
import { computed } from "vue";
import { formatCredits } from "@/services/utils";
import { sumPlanCredits } from "@/services/courses";

const props = defineProps({
  module: { type: Object, required: true },
  index: { type: Number, default: 0 }
});

const colors = [
  "bg-blue-600",
  "bg-indigo-500",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-cyan-500",
  "bg-sky-600",
  "bg-amber-500",
  "bg-rose-500"
];
const done = computed(() => sumPlanCredits(props.module.courses.filter((c) => c.status === "mastered")));
const percent = computed(() => {
  if (!props.module.requiredCredits) return 0;
  return Math.min(100, Math.round((done.value / props.module.requiredCredits) * 100));
});
</script>

<template>
  <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
    <div class="flex justify-between gap-2 text-xs mb-1.5">
      <span class="font-medium text-slate-700 truncate">{{ module.name }}</span>
      <span class="text-slate-500 shrink-0"
        >{{ formatCredits(done) }} / {{ formatCredits(module.requiredCredits) }} 学分 ({{ percent }}%)</span
      >
    </div>
    <div class="h-2 rounded-full bg-slate-200 overflow-hidden">
      <div
        class="h-full rounded-full transition-all"
        :class="colors[index % colors.length]"
        :style="{ width: `${percent}%` }"
      ></div>
    </div>
    <div class="mt-1.5 text-[10px] text-slate-400">
      {{ module.courses.length }} 门课程<span v-if="module.kind"> · {{ module.kind }}</span>
    </div>
  </div>
</template>
