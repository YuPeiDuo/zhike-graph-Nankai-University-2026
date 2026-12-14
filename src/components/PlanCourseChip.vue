<script setup>
import { computed } from "vue";
import StatusBadge from "./StatusBadge.vue";
import { formatCredits } from "@/services/utils";
import { getModuleLabel } from "@/services/courses";

const props = defineProps({
  item: { type: Object, required: true }
});
const emit = defineEmits(["open"]);

const borderClass = computed(() => {
  if (props.item.status === "mastered") return "border-emerald-200/80";
  if (props.item.status === "in_progress") return "border-blue-200/80";
  if (props.item.status === "failed") return "border-rose-200/80";
  return "border-slate-200/80";
});
</script>

<template>
  <button
    class="text-left w-[184px] px-2.5 py-2 rounded-lg bg-white border hover:border-blue-400 hover:shadow-xs transition"
    :class="borderClass"
    :title="item.teacher ? `${item.name} · ${item.teacher}` : item.name"
    @click="emit('open', item)"
  >
    <div class="text-[11px] font-semibold text-slate-800 leading-[15px] line-clamp-2">{{ item.name }}</div>
    <div class="flex items-center gap-1 mt-1">
      <span
        class="shrink-0 px-1.5 py-0.5 rounded text-[10px] border"
        :class="
          item.required
            ? 'bg-blue-50 text-blue-600 border-blue-100'
            : 'bg-slate-50 text-slate-500 border-slate-200'
        "
        >{{ item.required ? "必修" : "选修" }}</span
      >
      <StatusBadge :status="item.status" kind="plan" size="xs" />
    </div>
    <div class="text-[10px] text-slate-400 mt-1 truncate">
      <template v-if="item.code && item.code !== '—'">{{ item.code }} · </template>
      {{ formatCredits(item.credits) }} 学分 · {{ getModuleLabel(item) }}
    </div>
  </button>
</template>
