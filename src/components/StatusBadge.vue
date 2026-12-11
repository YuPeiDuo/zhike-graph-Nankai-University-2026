<script setup>
import { computed } from "vue";
import { STATUS_META } from "@/data/courses";
import { PLAN_STATUS_META } from "@/data/plan";

const props = defineProps({
  status: { type: String, required: true },
  kind: { type: String, default: "course" },
  short: { type: Boolean, default: false },
  size: { type: String, default: "sm" }
});

const meta = computed(() => (props.kind === "plan" ? PLAN_STATUS_META : STATUS_META)[props.status] || null);
const label = computed(() => {
  if (!meta.value) return props.status;
  if (props.short && meta.value.short) return meta.value.short;
  return meta.value.label;
});
const sizeClass = computed(() =>
  props.size === "xs" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]"
);
</script>

<template>
  <span
    class="inline-flex items-center rounded-full border font-medium whitespace-nowrap"
    :class="[meta?.badge, sizeClass]"
  >
    {{ label }}
  </span>
</template>
