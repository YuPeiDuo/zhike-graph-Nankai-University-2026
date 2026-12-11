<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useCourseStore } from "@/stores/courses";
import { useUserStore } from "@/stores/user";
import { useUiStore } from "@/stores/ui";
import { useCourseLocate } from "@/composables/useCourseLocate";

const router = useRouter();
const courseStore = useCourseStore();
const user = useUserStore();
const ui = useUiStore();
const { locate } = useCourseLocate();

const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const periods = Array.from({ length: 14 }, (_, index) => ({ p: index + 1 }));
const blockColors = [
  "bg-blue-50 border-blue-300 text-blue-900",
  "bg-indigo-50 border-indigo-300 text-indigo-900",
  "bg-emerald-50 border-emerald-300 text-emerald-900",
  "bg-amber-50 border-amber-300 text-amber-900",
  "bg-violet-50 border-violet-300 text-violet-900",
  "bg-cyan-50 border-cyan-300 text-cyan-900"
];

const activeCourses = computed(() =>
  courseStore.courses.filter((c) => c.status === "in_progress" && c.majors.includes(user.major))
);

// 无固定节次的课程（如体育保健等实践类教学）
const practiceCourses = computed(() => activeCourses.value.filter((c) => !(c.schedule || []).length));

const schedule = computed(() => {
  const cells = {};
  const skip = {};
  const color = {};
  activeCourses.value.forEach((course, index) => {
    color[course.id] = blockColors[index % blockColors.length];
    (course.schedule || []).forEach((slot) => {
      cells[`${slot.day}-${slot.start}`] = { course, span: slot.span, room: slot.room || "" };
      for (let k = 1; k < slot.span; k++) skip[`${slot.day}-${slot.start + k}`] = true;
    });
  });
  const rows = periods.map((row) => {
    const rowCells = [];
    for (let day = 1; day <= 7; day++) {
      const key = `${day}-${row.p}`;
      if (skip[key]) continue;
      const entry = cells[key];
      rowCells.push(
        entry
          ? { type: "course", day, course: entry.course, span: entry.span, room: entry.room }
          : { type: "empty", day }
      );
    }
    return { ...row, cells: rowCells };
  });
  return { rows, color };
});

function roomOf(course, slotRoom) {
  const note = courseStore.notes[course.id];
  return (note && note.room) || slotRoom || course.room;
}

function examOf(course) {
  return courseStore.notes[course.id]?.exam || "待定";
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-slate-900">我的课表（2026-2027 学年第一学期）</h1>
        <p class="text-xs text-slate-500 mt-0.5">
          点击课表中的课程可编辑教材/教室/考试/大作业备注，或反向定位至课程检索与树状图谱
        </p>
      </div>
      <button
        class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition"
        @click="router.push({ name: 'selection' })"
      >
        + 去选课中心加课
      </button>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-4 gap-4">
      <div class="xl:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
        <table class="w-full min-w-[720px] border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200">
              <th class="w-16 py-2.5 px-2 text-slate-500 font-medium border-r border-slate-200">节次</th>
              <th
                v-for="day in days"
                :key="day"
                class="py-2.5 px-2 text-slate-700 font-semibold border-r border-slate-100 last:border-r-0"
              >
                {{ day }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in schedule.rows"
              :key="row.p"
              class="border-b border-slate-100 last:border-b-0 h-14"
            >
              <td class="px-2 py-1 text-center border-r border-slate-200 bg-slate-50/60">
                <div class="font-semibold text-slate-700">第{{ row.p }}节</div>
              </td>
              <td
                v-for="cell in row.cells"
                :key="cell.day"
                :rowspan="cell.span || 1"
                class="border-r border-slate-100 last:border-r-0 p-1"
                :class="cell.type === 'course' ? 'align-top' : ''"
              >
                <div
                  v-if="cell.type === 'course'"
                  class="h-full min-h-[100px] p-2 rounded-xl border cursor-pointer hover:shadow-md transition flex flex-col justify-between"
                  :class="schedule.color[cell.course.id]"
                  role="button"
                  tabindex="0"
                  @click="ui.openNote(cell.course.id)"
                  @keydown.enter.prevent="ui.openNote(cell.course.id)"
                >
                  <div>
                    <div class="font-bold leading-snug">{{ cell.course.shortName }}</div>
                    <div class="text-[11px] opacity-80 mt-0.5">{{ roomOf(cell.course, cell.room) }}</div>
                  </div>
                  <div class="mt-2 flex items-center justify-between gap-1">
                    <span class="text-[10px] opacity-75">{{ cell.course.teacher }}</span>
                    <span
                      v-if="courseStore.notes[cell.course.id]?.memo"
                      class="px-1.5 py-0.5 rounded bg-white/70 text-[10px] font-medium"
                      >有备注</span
                    >
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="practiceCourses.length" class="border-t border-slate-200 px-4 py-3 bg-slate-50/70">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-slate-700">实践类教学（无固定节次）</span>
            <button
              v-for="course in practiceCourses"
              :key="course.id"
              class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700 hover:border-blue-400 transition"
              @click="ui.openNote(course.id)"
            >
              {{ course.name }} · {{ course.teacher }} · {{ course.room }}
            </button>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold text-slate-900">在修课程与学习备注</h2>
          <span class="text-xs text-slate-400">{{ activeCourses.length }} 门</span>
        </div>
        <div class="space-y-2.5 max-h-[540px] overflow-y-auto custom-scroll pr-1">
          <p v-if="!activeCourses.length" class="text-xs text-slate-400 py-8 text-center">
            暂无在修课程，可前往选课中心添加
          </p>
          <div
            v-for="course in activeCourses"
            :key="course.id"
            class="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-800">{{ course.name }}</span>
              <button
                class="text-[11px] text-blue-600 hover:underline shrink-0"
                @click="ui.openNote(course.id)"
              >
                编辑备注
              </button>
            </div>
            <div class="text-[11px] text-slate-500">
              教室：{{ courseStore.notes[course.id]?.room || course.room }} · 考试：{{ examOf(course) }}
            </div>
            <div v-if="courseStore.notes[course.id]?.book" class="text-[11px] text-slate-600">
              教材：{{ courseStore.notes[course.id].book }}
            </div>
            <div
              v-if="courseStore.notes[course.id]?.memo"
              class="text-[11px] text-slate-700 bg-white p-2 rounded-lg border border-slate-200/60"
            >
              {{ courseStore.notes[course.id].memo }}
            </div>
            <div class="flex items-center gap-2 pt-1">
              <button
                class="px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-medium"
                @click="locate(course.id, 'graph')"
              >
                树状图定位
              </button>
              <button
                class="px-2 py-1 rounded-md bg-slate-200/70 text-slate-700 hover:bg-slate-200 text-[11px] font-medium"
                @click="locate(course.id, 'table')"
              >
                常规视图定位
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
