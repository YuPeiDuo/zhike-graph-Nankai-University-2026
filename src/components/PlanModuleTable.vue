<script setup>
import { formatCredits } from "@/services/utils";
import { sumPlanCredits } from "@/services/courses";
import { PLAN_STATUS_META } from "@/data/plan";

defineProps({
  model: { type: Object, required: true }
});
const emit = defineEmits(["open"]);

function doneCredits(module) {
  return sumPlanCredits(module.courses.filter((c) => c.status === "mastered"));
}
function statusMeta(status) {
  return PLAN_STATUS_META[status] || PLAN_STATUS_META.pending;
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs">
      <thead>
        <tr class="border-b border-slate-200 text-slate-500">
          <th class="py-2.5 px-3 font-semibold">课程名称</th>
          <th class="py-2.5 px-3 font-semibold">课程代码</th>
          <th class="py-2.5 px-3 font-semibold">学分</th>
          <th class="py-2.5 px-3 font-semibold">开课学期</th>
          <th class="py-2.5 px-3 font-semibold">必修</th>
          <th class="py-2.5 px-3 font-semibold">修读状态</th>
          <th class="py-2.5 px-3 font-semibold">开课院系</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="module in model.modules" :key="module.id">
          <tr class="bg-slate-100/70 border-y border-slate-200">
            <td colspan="7" class="py-2 px-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold text-slate-800">{{ module.name }}</span>
                  <span
                    v-if="module.kind"
                    class="px-1.5 py-0.5 rounded text-[10px] bg-white border border-slate-200 text-slate-500"
                    >{{ module.kind }}</span
                  >
                </div>
                <div class="text-[11px] text-slate-500">
                  开设 {{ formatCredits(sumPlanCredits(module.courses)) }} 学分 · 应修
                  <span class="font-semibold text-slate-800">{{
                    formatCredits(module.requiredCredits)
                  }}</span>
                  · 已修
                  <span
                    class="font-semibold"
                    :class="doneCredits(module) ? 'text-emerald-600' : 'text-slate-400'"
                    >{{ formatCredits(doneCredits(module)) }}</span
                  >
                </div>
              </div>
            </td>
          </tr>
          <tr
            v-for="course in module.courses"
            :key="course.uid"
            class="border-b border-slate-100 hover:bg-blue-50/40 cursor-pointer transition"
            @click="emit('open', course)"
          >
            <td class="py-2 px-3">
              <div class="font-medium text-slate-800">{{ course.name }}</div>
              <div v-if="course.group" class="text-[10px] text-slate-400 mt-0.5">{{ course.group }}</div>
            </td>
            <td class="py-2 px-3 font-mono text-slate-500 whitespace-nowrap">
              {{ course.code && course.code !== "—" ? course.code : "—" }}
            </td>
            <td class="py-2 px-3 text-slate-600 whitespace-nowrap">{{ formatCredits(course.credits) }}</td>
            <td class="py-2 px-3 text-slate-500 whitespace-nowrap">
              {{ course.semesterText || course.semester }}
            </td>
            <td class="py-2 px-3 whitespace-nowrap">
              <span v-if="course.required" class="text-blue-600 font-medium">是</span>
              <span v-else class="text-slate-400">否</span>
            </td>
            <td class="py-2 px-3 whitespace-nowrap">
              <span
                class="px-1.5 py-0.5 rounded text-[10px] border"
                :class="statusMeta(course.status).badge"
                >{{ statusMeta(course.status).label }}</span
              >
            </td>
            <td class="py-2 px-3 text-slate-500">{{ course.college }}</td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>
