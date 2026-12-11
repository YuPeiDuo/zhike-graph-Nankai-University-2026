<script setup>
import { computed } from "vue";
import PlanCourseChip from "./PlanCourseChip.vue";
import { formatCredits } from "@/services/utils";
import { sumPlanCredits } from "@/services/courses";

const props = defineProps({
  model: { type: Object, required: true },
  semester: { type: Number, required: true }
});
const emit = defineEmits(["open"]);

const semesterLabels = ["大一上", "大一下", "大二上", "大二下", "大三上", "大三下", "大四上", "大四下"];

const list = computed(() => props.model.items.filter((i) => i.semester === props.semester));
const credits = computed(() => sumPlanCredits(list.value));
const earned = computed(() => sumPlanCredits(list.value.filter((i) => i.status === "mastered")));
const inProgress = computed(() => list.value.filter((i) => i.status === "in_progress").length);
</script>

<template>
  <div class="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
      <div class="flex items-center gap-2">
        <span
          class="w-6 h-6 rounded-lg bg-blue-600 text-white text-[11px] font-bold inline-flex items-center justify-center"
          >{{ semester }}</span
        >
        <span class="text-xs font-semibold text-slate-800">第 {{ semester }} 学期</span>
        <span class="text-[11px] text-slate-400"
          >{{ semesterLabels[semester - 1] }} · {{ list.length }} 门 · 开设
          {{ formatCredits(credits) }} 学分</span
        >
      </div>
      <div class="flex items-center gap-2.5 text-[11px]">
        <span v-if="inProgress" class="text-blue-600">在修 {{ inProgress }} 门</span>
        <span :class="earned ? 'text-emerald-600' : 'text-slate-400'"
          >已修 {{ formatCredits(earned) }} 学分</span
        >
      </div>
    </div>
    <div class="flex flex-wrap gap-1.5">
      <PlanCourseChip v-for="item in list" :key="item.uid" :item="item" @open="emit('open', item)" />
      <span v-if="!list.length" class="text-[11px] text-slate-400 py-1">本学期无课程安排</span>
    </div>
  </div>
</template>
