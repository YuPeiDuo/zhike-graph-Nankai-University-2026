<script setup>
import { computed, reactive, watch } from "vue";
import { X } from "lucide-vue-next";
import { useUiStore } from "@/stores/ui";
import { useCourseStore } from "@/stores/courses";
import { useToast } from "@/composables/useToast";
import { useCourseLocate } from "@/composables/useCourseLocate";

const ui = useUiStore();
const courseStore = useCourseStore();
const { showToast } = useToast();
const { locate } = useCourseLocate();

const course = computed(() => (ui.noteModalId ? courseStore.courseById(ui.noteModalId) : null));

const form = reactive({ room: "", exam: "", book: "", memo: "" });

watch(
  () => ui.noteModalId,
  (id) => {
    if (!id) return;
    const saved = courseStore.notes[id] || {};
    form.room = saved.room ?? course.value?.room ?? "";
    form.exam = saved.exam ?? "";
    form.book = saved.book ?? "";
    form.memo = saved.memo ?? "";
  },
  { immediate: true }
);

function close() {
  ui.noteModalId = null;
}

function save() {
  if (!course.value) return;
  courseStore.saveNote(course.value.id, {
    room: form.room.trim(),
    exam: form.exam.trim(),
    book: form.book.trim(),
    memo: form.memo.trim()
  });
  showToast("学习备注已保存", "success");
  close();
}
</script>

<template>
  <div
    v-if="course"
    class="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    @click.self="close"
  >
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-semibold text-slate-900">{{ course.name }} · 学习任务备注</h3>
        <button class="p-1 rounded-lg hover:bg-slate-100 text-slate-500" aria-label="关闭" @click="close">
          <X class="w-4 h-4" />
        </button>
      </div>
      <form class="p-5 space-y-3.5 text-sm" @submit.prevent="save">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-slate-500 mb-1" for="note-room">上课教室</label>
            <input
              id="note-room"
              v-model="form.room"
              type="text"
              placeholder="如：主楼 B304"
              class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-xs text-slate-500 mb-1" for="note-exam">考试时间</label>
            <input
              id="note-exam"
              v-model="form.exam"
              type="text"
              placeholder="如：第18周 周三 14:00"
              class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div>
          <label class="block text-xs text-slate-500 mb-1" for="note-book">所需教材 / 参考书</label>
          <input
            id="note-book"
            v-model="form.book"
            type="text"
            placeholder="如：《操作系统概念》第10版"
            class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label class="block text-xs text-slate-500 mb-1" for="note-memo">大作业 / 学习任务备注</label>
          <textarea
            id="note-memo"
            v-model="form.memo"
            rows="3"
            placeholder="记录实验截止日期、分组要求或重点复习章节..."
            class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          ></textarea>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-medium transition"
              @click="locate(course.id, 'graph')"
            >
              定位到树状图
            </button>
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium transition"
              @click="locate(course.id, 'table')"
            >
              定位到常规视图
            </button>
          </div>
          <button
            type="submit"
            class="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition"
          >
            保存备注
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
