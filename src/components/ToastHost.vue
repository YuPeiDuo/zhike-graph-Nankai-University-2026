<script setup>
import { useToast } from "@/composables/useToast";

const { toasts } = useToast();
const toneClass = {
  info: "bg-slate-900 text-white",
  success: "bg-emerald-600 text-white",
  warn: "bg-amber-500 text-white"
};
</script>

<template>
  <div class="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-2 pointer-events-none">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium"
        :class="toneClass[toast.type] || toneClass.info"
      >
        {{ toast.message }}
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
