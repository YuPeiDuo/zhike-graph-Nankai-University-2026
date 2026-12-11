<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  suffix: { type: String, default: "" },
  hint: { type: String, default: "" },
  tone: { type: String, default: "slate" },
  progress: { type: Number, default: null }
});

const toneClass = {
  slate: "text-slate-900",
  blue: "text-blue-600",
  emerald: "text-emerald-600",
  rose: "text-rose-600",
  amber: "text-amber-600"
};
const barClass = {
  emerald: "bg-emerald-500",
  blue: "bg-blue-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500"
};
</script>

<template>
  <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
    <div class="text-xs text-slate-500">{{ label }}</div>
    <div class="mt-2 flex items-baseline gap-1.5">
      <span class="text-2xl font-bold" :class="toneClass[tone] || toneClass.slate">{{ value }}</span>
      <span v-if="suffix" class="text-xs text-slate-400">{{ suffix }}</span>
    </div>
    <div v-if="progress !== null" class="mt-2.5 h-2 rounded-full bg-slate-100 overflow-hidden">
      <div
        class="h-full rounded-full"
        :class="barClass[tone] || barClass.emerald"
        :style="{ width: `${progress}%` }"
      ></div>
    </div>
    <div v-if="hint" class="mt-2 text-[11px]" :class="tone === 'rose' ? 'text-rose-500' : 'text-slate-500'">
      {{ hint }}
    </div>
  </div>
</template>
