<script setup>
import { watch } from "vue";
import { RouterView } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";
import CourseModal from "@/components/CourseModal.vue";
import NoteModal from "@/components/NoteModal.vue";
import ToastHost from "@/components/ToastHost.vue";
import { useUserStore } from "@/stores/user";
import { useCourseStore } from "@/stores/courses";
import { useTaskStore } from "@/stores/tasks";
import { saveProfile } from "@/services/storage";

const user = useUserStore();
const courseStore = useCourseStore();
const taskStore = useTaskStore();

// 课程状态、学习备注、任务变化时写入当前学号 + 专业的本地存档
watch(
  () => [courseStore.courses, courseStore.notes, courseStore.planStatus, taskStore.tasks],
  () => {
    if (!user.loggedIn) return;
    saveProfile(user.studentId, user.major, {
      courses: courseStore.courses,
      notes: courseStore.notes,
      planStatus: courseStore.planStatus,
      tasks: taskStore.tasks
    });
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
    <CourseModal v-if="user.loggedIn" />
    <NoteModal />
    <ToastHost />
  </div>
</template>
