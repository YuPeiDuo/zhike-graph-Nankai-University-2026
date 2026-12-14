<script setup>
import { computed, ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { LogOut, Menu, Network } from "lucide-vue-next";
import { useUserStore } from "@/stores/user";
import { useUiStore } from "@/stores/ui";
import { useTaskStore } from "@/stores/tasks";
import { useCourseStore } from "@/stores/courses";
import { useToast } from "@/composables/useToast";

const user = useUserStore();
const ui = useUiStore();
const tasks = useTaskStore();
const courseStore = useCourseStore();
const router = useRouter();
const { showToast } = useToast();

const mobileOpen = ref(false);
const links = [
  { name: "plan", label: "培养计划" },
  { name: "schedule", label: "我的课表" },
  { name: "search", label: "课程检索" },
  { name: "tasks", label: "任务提醒" }
];

const pendingTasks = computed(() => tasks.tasks.filter((t) => !t.done).length);

async function logout() {
  ui.closeModals();
  await user.logout();
  courseStore.reset();
  tasks.reset();
  showToast("已退出当前账号", "info");
  router.push({ name: "login" });
}
</script>

<template>
  <header class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
    <div class="max-w-[1440px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 shrink-0">
        <div class="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
          <Network class="w-4 h-4" />
        </div>
        <span class="font-bold text-slate-900 tracking-tight text-sm sm:text-base">智课图谱</span>
      </div>

      <nav class="hidden md:flex items-center gap-1">
        <RouterLink
          v-for="link in links"
          :key="link.name"
          :to="{ name: link.name }"
          class="px-3.5 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5"
          :class="
            $route.name === link.name
              ? 'bg-blue-50 text-blue-700 font-semibold'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          "
        >
          <span>{{ link.label }}</span>
          <span
            v-if="link.name === 'tasks'"
            class="px-1.5 py-0.5 text-[11px] rounded-full bg-rose-100 text-rose-600 font-semibold"
            >{{ pendingTasks }}</span
          >
        </RouterLink>
      </nav>

      <div class="flex items-center gap-2">
        <div
          class="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100 text-xs text-slate-700"
        >
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>{{ user.displayName }}</span>
        </div>
        <button
          class="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 flex items-center gap-1 transition"
          title="退出当前账号"
          @click="logout"
        >
          <LogOut class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">退出登录</span>
        </button>
        <button
          class="md:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
          aria-label="打开导航菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <Menu class="w-5 h-5" />
        </button>
      </div>
    </div>

    <div
      v-if="mobileOpen"
      class="md:hidden border-t border-slate-100 bg-white px-4 py-2 flex flex-wrap gap-1.5"
    >
      <RouterLink
        v-for="link in links"
        :key="link.name"
        :to="{ name: link.name }"
        class="px-3 py-1.5 rounded-lg text-xs font-medium"
        :class="$route.name === link.name ? 'bg-blue-50 text-blue-700' : 'text-slate-600'"
        @click="mobileOpen = false"
        >{{ link.label }}</RouterLink
      >
    </div>
  </header>
</template>
