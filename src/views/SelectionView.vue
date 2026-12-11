<script setup>
import { computed } from "vue";
import { useCourseStore } from "@/stores/courses";
import { useUserStore } from "@/stores/user";
import { useUiStore } from "@/stores/ui";
import StatusBadge from "@/components/StatusBadge.vue";
import { useToast } from "@/composables/useToast";
import { useCourseLocate } from "@/composables/useCourseLocate";

const courseStore = useCourseStore();
const user = useUserStore();
const ui = useUiStore();
const { showToast } = useToast();
const { locate } = useCourseLocate();

const mine = computed(() => courseStore.courses.filter((c) => c.majors.includes(user.major)));
const selectable = computed(() =>
  mine.value.filter((c) => c.status === "recommended" || c.status === "available")
);
const current = computed(() => mine.value.filter((c) => c.status === "in_progress"));
const locked = computed(() => mine.value.filter((c) => c.status === "locked" || c.status === "failed"));

function enroll(course) {
  const error = courseStore.setStatus(course.id, "in_progress");
  if (error) {
    showToast(error, "warn");
    return;
  }
  showToast(`已选修《${course.shortName}》，并同步至我的课表`, "success");
}

function drop(course) {
  const error = courseStore.drop(course.id);
  if (error) {
    showToast(error, "warn");
    return;
  }
  showToast(`已退选《${course.shortName}》`, "warn");
}
</script>
<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold text-slate-900">辅助选课中心</h1>
      <p class="text-xs text-slate-500 mt-0.5">
        基于有向课程依赖网络自动校验先修资格，选课/退课将实时同步至“我的课表”与“树状图谱”
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold text-amber-700">当前可选 / 推荐课程</h2>
          <span class="text-xs text-slate-400">{{ selectable.length }} 门</span>
        </div>
        <div class="space-y-2.5">
          <p v-if="!selectable.length" class="text-xs text-slate-400 py-6 text-center">暂无待选课程</p>
          <div
            v-for="course in selectable"
            :key="course.id"
            class="p-3 rounded-xl border border-slate-200/80 hover:border-blue-300 transition space-y-2"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-xs font-bold text-slate-900">{{ course.name }}</div>
                <div class="text-[11px] text-slate-500 mt-0.5">
                  {{ course.code }} · {{ course.teacher }} · {{ course.credits }}学分
                </div>
              </div>
              <StatusBadge :status="course.status" short size="xs" />
            </div>
            <div class="flex items-center justify-between gap-2 pt-1">
              <button
                class="text-[11px] text-slate-500 hover:text-blue-600"
                @click="ui.openCourse(course.id)"
              >
                查看先修/详情
              </button>
              <button
                class="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium transition"
                @click="enroll(course)"
              >
                加入课表
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold text-blue-700">本学期已选（学习中）</h2>
          <span class="text-xs text-slate-400">{{ current.length }} 门</span>
        </div>
        <div class="space-y-2.5">
          <p v-if="!current.length" class="text-xs text-slate-400 py-6 text-center">
            暂无在修课程，可从左侧「加入课表」
          </p>
          <div
            v-for="course in current"
            :key="course.id"
            class="p-3 rounded-xl bg-blue-50/50 border border-blue-200/70 space-y-2"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-xs font-bold text-slate-900">{{ course.name }}</div>
                <div class="text-[11px] text-slate-500 mt-0.5">
                  {{ course.code }} · {{ course.teacher }} · {{ course.credits }}学分
                </div>
              </div>
              <span
                class="px-2 py-0.5 rounded-full text-[10px] border bg-blue-100 text-blue-700 border-blue-200"
                >在修</span
              >
            </div>
            <div class="flex items-center justify-between gap-2 pt-1">
              <button class="text-[11px] text-indigo-600 hover:underline" @click="locate(course.id, 'graph')">
                图谱定位
              </button>
              <button
                class="px-3 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-medium transition"
                @click="drop(course)"
              >
                退选
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold text-slate-700">未解锁 / 需巩固课程</h2>
          <span class="text-xs text-slate-400">{{ locked.length }} 门</span>
        </div>
        <div class="space-y-2.5">
          <p v-if="!locked.length" class="text-xs text-slate-400 py-6 text-center">暂无未解锁课程</p>
          <div
            v-for="course in locked"
            :key="course.id"
            class="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="text-xs font-bold text-slate-800">{{ course.name }}</div>
              <StatusBadge :status="course.status" short size="xs" />
            </div>
            <div class="text-[11px] text-slate-500">
              <template v-if="course.status === 'failed'"
                >历史成绩未通过，建议点击详情切换为重修学习中</template
              >
              <template v-else
                >待完成先修：{{
                  course.prereqs
                    .map((id) => courseStore.courseById(id))
                    .filter((c) => c && c.status !== "mastered")
                    .map((c) => c.shortName)
                    .join("、")
                }}</template
              >
            </div>
            <button class="text-[11px] text-blue-600 hover:underline" @click="ui.openCourse(course.id)">
              查看前置依赖 →
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
