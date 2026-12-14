<script setup>
import { nextTick, ref, watch } from "vue";
import StatusBadge from "./StatusBadge.vue";
import { getCategoryLabel } from "@/services/courses";

const props = defineProps({
  list: { type: Array, required: true },
  locatedId: { type: String, default: null },
  graphIds: { type: Array, default: () => [] }
});
const emit = defineEmits(["open", "locate", "remove-custom"]);

const bodyRef = ref(null);

watch(
  () => props.locatedId,
  async (id) => {
    if (!id) return;
    await nextTick();
    const row = bodyRef.value?.querySelector(`[data-row-course="${id}"]`);
    row?.scrollIntoView({ block: "center", inline: "nearest" });
  }
);
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs">
      <thead>
        <tr class="border-b border-slate-200 text-slate-500 bg-white">
          <th class="py-3 px-4 font-semibold">编号</th>
          <th class="py-3 px-4 font-semibold">名称</th>
          <th class="py-3 px-4 font-semibold">开课学院</th>
          <th class="py-3 px-4 font-semibold">任课教师</th>
          <th class="py-3 px-4 font-semibold">学分</th>
          <th class="py-3 px-4 font-semibold">培养计划</th>
          <th class="py-3 px-4 font-semibold">当前状态</th>
          <th class="py-3 px-4 font-semibold text-right">操作</th>
        </tr>
      </thead>
      <tbody ref="bodyRef" class="divide-y divide-slate-100">
        <tr
          v-for="course in list"
          :key="course.id"
          :data-row-course="course.id"
          :tabindex="course.custom ? -1 : 0"
          class="transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
          :class="[
            course.custom ? 'cursor-default' : 'cursor-pointer',
            locatedId === course.id ? 'bg-amber-50 ring-1 ring-inset ring-amber-300' : 'hover:bg-blue-50/40'
          ]"
          :aria-label="course.custom ? `自定义课程：${course.name}` : `查看课程：${course.name}`"
          @click="course.custom ? null : emit('open', course.id)"
          @keydown.enter.prevent="course.custom ? null : emit('open', course.id)"
          @keydown.space.prevent="course.custom ? null : emit('open', course.id)"
        >
          <td class="py-3 px-4 font-mono text-slate-600">{{ course.code }}</td>
          <td class="py-3 px-4">
            <div class="font-semibold text-slate-900">{{ course.name }}</div>
            <div class="text-[11px] text-slate-400">
              {{ getCategoryLabel(course) }} ·
              {{ course.custom ? "自定义课程" : `第${course.semester}学期` }}
            </div>
          </td>
          <td class="py-3 px-4 text-slate-600">{{ course.college }}</td>
          <td class="py-3 px-4 text-slate-600">{{ course.teacher }}</td>
          <td class="py-3 px-4 font-semibold text-slate-700">{{ course.credits }}</td>
          <td class="py-3 px-4">
            <span
              class="px-2 py-0.5 rounded-full text-[11px]"
              :class="course.inPlan ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'"
              >{{ course.inPlan ? "是" : "否" }}</span
            >
          </td>
          <td class="py-3 px-4"><StatusBadge :status="course.status" /></td>
          <td class="py-3 px-4 text-right">
            <button
              v-if="course.custom"
              class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-[11px] font-medium transition"
              @click.stop="emit('remove-custom', course.id)"
            >
              删除
            </button>
            <button
              v-else-if="graphIds.includes(course.id)"
              class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-medium transition"
              @click.stop="emit('locate', course.id, 'graph')"
            >
              图谱定位
            </button>
            <span v-else class="text-[11px] text-slate-300">不在图谱</span>
          </td>
        </tr>
        <tr v-if="!list.length">
          <td colspan="8" class="py-12 text-center text-slate-400">没有符合筛选条件的课程</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
