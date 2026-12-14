<script setup>
import { ref } from "vue";
import StatusBadge from "./StatusBadge.vue";
import { getCategoryLabel, getModuleLabel } from "@/services/courses";

defineProps({
  list: { type: Array, required: true },
  total: { type: Number, default: 0 }
});
const emit = defineEmits(["open", "locate", "remove-course"]);

const bodyRef = ref(null);
defineExpose({ bodyRef });
</script>

<template>
  <div class="px-4 pb-4">
    <table class="w-full text-left border-collapse text-xs">
      <thead>
        <tr class="border-b border-slate-200 text-slate-500">
          <th class="py-3 px-4 font-semibold">编号</th>
          <th class="py-3 px-4 font-semibold">名称</th>
          <th class="py-3 px-4 font-semibold">课程类型</th>
          <th class="py-3 px-4 font-semibold">任课教师</th>
          <th class="py-3 px-4 font-semibold">学分</th>
          <th class="py-3 px-4 font-semibold">当前状态</th>
          <th class="py-3 px-4 font-semibold text-right">操作</th>
        </tr>
      </thead>
      <tbody ref="bodyRef" class="divide-y divide-slate-100">
        <tr
          v-for="course in list"
          :key="course.id"
          :data-row-course="course.id"
          tabindex="0"
          class="cursor-pointer transition hover:bg-blue-50/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
          :aria-label="`编辑课程：${course.name}`"
          @click="emit('open', course.id)"
          @keydown.enter.prevent="emit('open', course.id)"
          @keydown.space.prevent="emit('open', course.id)"
        >
          <td class="py-3 px-4 font-mono text-slate-600">{{ course.code }}</td>
          <td class="py-3 px-4">
            <div class="font-semibold text-slate-900">{{ course.name }}</div>
            <div class="text-[11px] text-slate-400">
              {{ getCategoryLabel(course) }} · 第{{ course.semester }}学期
            </div>
          </td>
          <td class="py-3 px-4 text-slate-600">{{ getModuleLabel(course) }}</td>
          <td class="py-3 px-4 text-slate-600">
            <div>{{ course.teacher || "—" }}</div>
            <div v-if="course.ta" class="text-[11px] text-slate-400">助教：{{ course.ta }}</div>
          </td>
          <td class="py-3 px-4 font-semibold text-slate-700">{{ course.credits }}</td>
          <td class="py-3 px-4"><StatusBadge :status="course.status" /></td>
          <td class="py-3 px-4 text-right">
            <div class="inline-flex items-center gap-1.5">
              <button
                class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-medium transition"
                @click.stop="emit('locate', course.id, 'graph')"
              >
                图谱定位
              </button>
              <button
                class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-[11px] font-medium transition"
                @click.stop="emit('remove-course', course.id)"
              >
                删除
              </button>
            </div>
          </td>
        </tr>
        <tr v-if="!list.length">
          <td colspan="7" class="py-12 text-center text-slate-400">
            {{ total === 0 ? "还没有课程，点击右上角「添加课程」开始" : "没有符合筛选条件的课程" }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
