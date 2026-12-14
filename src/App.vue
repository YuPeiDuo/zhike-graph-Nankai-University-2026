<script setup>
import { watch } from "vue";
import { RouterView } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";
import CourseFormModal from "@/components/CourseFormModal.vue";
import NoteModal from "@/components/NoteModal.vue";
import ToastHost from "@/components/ToastHost.vue";
import { useUserStore } from "@/stores/user";
import { useCourseStore } from "@/stores/courses";
import { useTaskStore } from "@/stores/tasks";
import { useUiStore } from "@/stores/ui";
import { api } from "@/services/api";

const user = useUserStore();
const courseStore = useCourseStore();
const taskStore = useTaskStore();
const ui = useUiStore();

let saveTimer = null;

// 课程、备注、任务变化时写回服务端档案（防抖 500ms）
watch(
  () => [courseStore.courses, courseStore.notes, taskStore.tasks],
  () => {
    if (!user.loggedIn || !user.token || !courseStore.loaded) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      api.saveProfile(user.token, {
        courses: courseStore.courses,
        notes: courseStore.notes,
        tasks: taskStore.tasks
      });
    }, 500);
  },
  { deep: true }
);
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <AppHeader v-if="user.loggedIn" />
    <main class="flex-1 w-full mx-auto max-w-[1440px]" :class="user.loggedIn ? 'p-4' : ''">
      <RouterView />
    </main>
    <CourseFormModal
      v-if="user.loggedIn && ui.courseModal"
      :course-id="ui.courseModal.id"
      @close="ui.courseModal = null"
    />
    <NoteModal />
    <ToastHost />
  </div>
</template>
