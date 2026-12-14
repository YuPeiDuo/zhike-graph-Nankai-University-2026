<script setup>
import { computed } from "vue";
import { Crosshair, MapPin, X } from "lucide-vue-next";
import { useUiStore } from "@/stores/ui";
import { useCourseStore } from "@/stores/courses";
import { useUserStore } from "@/stores/user";
import { STATUS_META } from "@/data/courses";
import { PLAN_STATUS_META } from "@/data/plan";
import { buildPlanModel, getCategoryLabel, getFollowUps } from "@/services/courses";
import { formatCredits } from "@/services/utils";
import { useCourseLocate } from "@/composables/useCourseLocate";
import { useToast } from "@/composables/useToast";

const ui = useUiStore();
const courseStore = useCourseStore();
const user = useUserStore();
const { locate } = useCourseLocate();
const { showToast } = useToast();

const mode = computed(() => ui.courseModal?.type || null);
const course = computed(() => (mode.value === "course" ? courseStore.courseById(ui.courseModal.id) : null));
const planModel = computed(() =>
  mode.value === "plan" ? buildPlanModel(courseStore.courses, user.major, courseStore.planStatus) : null
);
const planItem = computed(() => (mode.value === "plan" ? planModel.value?.uidMap[ui.courseModal.uid] : null));
const planMeta = computed(() => (planItem.value ? PLAN_STATUS_META[planItem.value.status] : null));
const planPrereqs = computed(() => {
  if (!planItem.value) return [];
  return (planItem.value.prereqs || [])
    .map((code) => planModel.value.items.find((item) => item.code === code))
    .filter(Boolean);
});
const planFollows = computed(() => {
  if (!planItem.value) return [];
  return planModel.value.items.filter((item) => (item.prereqs || []).includes(planItem.value.code));
});
const planStatusOptions = ["mastered", "in_progress", "failed", "pending"];

function setPlanStatus(next) {
  const error = courseStore.setPlanStatus(planItem.value.code, next);
  if (error) {
    showToast(error, "warn");
    return;
  }
  showToast(`已将《${planItem.value.name}》状态更新为“${PLAN_STATUS_META[next].label}”`, "success");
}

const prereqCourses = computed(() =>
  course.value ? course.value.prereqs.map((id) => courseStore.courseById(id)).filter(Boolean) : []
);
const followCourses = computed(() =>
  course.value ? getFollowUps(courseStore.courses, course.value.id) : []
);

const statusOptions = ["mastered", "in_progress", "available", "recommended", "failed"];

function setStatus(next) {
  const error = courseStore.setStatus(course.value.id, next);
  if (error) {
    showToast(error, "warn");
    return;
  }
  showToast(
    `已将《${course.value.shortName}》状态更新为“${STATUS_META[course.value.status].label}”`,
    "success"
  );
}

function close() {
  ui.closeModals();
}
</script>

<template>
  <div
    v-if="course || planItem"
    class="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    @click.self="close"
  >
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
        <div v-if="course">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">{{
              course.code
            }}</span>
            <span
              class="px-2 py-0.5 rounded-full text-xs border font-medium"
              :class="STATUS_META[course.status].badge"
              >{{ STATUS_META[course.status].label }}</span
            >
            <span class="text-xs text-slate-400">{{ getCategoryLabel(course) }}</span>
          </div>
          <h3 class="text-lg font-bold text-slate-900 mt-1.5">{{ course.name }}</h3>
        </div>
        <div v-else>
          <div class="flex flex-wrap items-center gap-2">
            <span
              v-if="planItem.code && planItem.code !== '—'"
              class="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600"
              >{{ planItem.code }}</span
            >
            <span
              class="px-2 py-0.5 rounded-full text-xs border font-medium"
              :class="
                planItem.required
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              "
              >{{ planItem.required ? "必修" : "选修" }}</span
            >
            <span class="px-2 py-0.5 rounded-full text-xs border font-medium" :class="planMeta.badge">{{
              planMeta.label
            }}</span>
            <span class="text-xs text-slate-400">{{ ui.courseModal.moduleName }}</span>
          </div>
          <h3 class="text-lg font-bold text-slate-900 mt-1.5">{{ planItem.name }}</h3>
        </div>
        <button class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500" aria-label="关闭" @click="close">
          <X class="w-5 h-5" />
        </button>
      </div>

      <div v-if="course" class="p-6 overflow-y-auto custom-scroll space-y-5 text-sm">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div class="p-2.5 rounded-xl bg-slate-50">
            <div class="text-slate-400">开课学院</div>
            <div class="font-semibold text-slate-800 mt-0.5">{{ course.college }}</div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-50">
            <div class="text-slate-400">任课教师</div>
            <div class="font-semibold text-slate-800 mt-0.5">{{ course.teacher }}</div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-50">
            <div class="text-slate-400">学分 / 学期</div>
            <div class="font-semibold text-slate-800 mt-0.5">
              {{ formatCredits(course.credits) }} 学分 · 第{{ course.semester }}学期
            </div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-50">
            <div class="text-slate-400">模拟成绩</div>
            <div class="font-semibold text-slate-800 mt-0.5">{{ course.score ?? "暂无" }}</div>
          </div>
        </div>

        <div>
          <div class="text-xs font-semibold text-slate-700 mb-1">课程简介</div>
          <p class="text-xs text-slate-600 leading-relaxed">{{ course.desc }}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="p-3.5 rounded-xl border border-slate-200/80">
            <div class="text-xs font-semibold text-slate-700 mb-2">先修课程（需要先学）</div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="pre in prereqCourses"
                :key="pre.id"
                class="px-2.5 py-1 rounded-lg border text-xs font-medium hover:shadow-xs transition"
                :class="STATUS_META[pre.status].badge"
                @click="ui.openCourse(pre.id)"
              >
                {{ pre.shortName }} · {{ STATUS_META[pre.status].short }}
              </button>
              <span v-if="!prereqCourses.length" class="text-xs text-slate-400">无先修要求，可直接学习</span>
            </div>
          </div>

          <div class="p-3.5 rounded-xl border border-slate-200/80">
            <div class="text-xs font-semibold text-slate-700 mb-2">后续课程（打下基础）</div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="next in followCourses"
                :key="next.id"
                class="px-2.5 py-1 rounded-lg border text-xs font-medium hover:shadow-xs transition"
                :class="STATUS_META[next.status].badge"
                @click="ui.openCourse(next.id)"
              >
                {{ next.shortName }} · {{ STATUS_META[next.status].short }}
              </button>
              <span v-if="!followCourses.length" class="text-xs text-slate-400"
                >当前为该方向高阶终结课程</span
              >
            </div>
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
          <div class="text-xs font-semibold text-slate-700 mb-2">
            模拟切换修读状态（实时联动后续课程解锁；成绩为演示值）
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="status in statusOptions"
              :key="status"
              class="px-2.5 py-1 rounded-lg text-xs border transition"
              :class="
                course.status === status
                  ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              "
              @click="setStatus(status)"
            >
              {{ STATUS_META[status].label }}
            </button>
          </div>
        </div>
      </div>

      <div v-else class="p-6 overflow-y-auto custom-scroll space-y-5 text-sm">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div class="p-2.5 rounded-xl bg-slate-50">
            <div class="text-slate-400">开课学院</div>
            <div class="font-semibold text-slate-800 mt-0.5">{{ planItem.college || "—" }}</div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-50">
            <div class="text-slate-400">学分</div>
            <div class="font-semibold text-slate-800 mt-0.5">{{ formatCredits(planItem.credits) }} 学分</div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-50">
            <div class="text-slate-400">开课学期</div>
            <div class="font-semibold text-slate-800 mt-0.5">
              {{ planItem.semesterText || planItem.semester }}
            </div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-50">
            <div class="text-slate-400">修读状态</div>
            <div class="font-semibold mt-0.5" :class="planMeta.text">
              {{ planMeta.label
              }}<template v-if="planItem.score !== null"> · {{ planItem.score }} 分</template>
            </div>
          </div>
        </div>
        <div v-if="planItem.group" class="text-xs text-slate-600">
          <span class="font-semibold text-slate-700">课程分组：</span>{{ planItem.group }}
        </div>
        <div v-if="planItem.note" class="text-xs text-slate-600">
          <span class="font-semibold text-slate-700">备注：</span>{{ planItem.note }}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="p-3.5 rounded-xl border border-slate-200/80">
            <div class="text-xs font-semibold text-slate-700 mb-2">先修课程（需要先学）</div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="pre in planPrereqs"
                :key="pre.uid"
                class="px-2.5 py-1 rounded-lg border text-xs font-medium hover:shadow-xs transition"
                :class="PLAN_STATUS_META[pre.status].badge"
                @click="ui.openPlanCourse(pre.uid, ui.courseModal.moduleName)"
              >
                {{ pre.name }} · {{ PLAN_STATUS_META[pre.status].label }}
              </button>
              <span v-if="!planPrereqs.length" class="text-xs text-slate-400">无先修要求，可直接学习</span>
            </div>
          </div>
          <div class="p-3.5 rounded-xl border border-slate-200/80">
            <div class="text-xs font-semibold text-slate-700 mb-2">后续课程（打下基础）</div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="next in planFollows"
                :key="next.uid"
                class="px-2.5 py-1 rounded-lg border text-xs font-medium hover:shadow-xs transition"
                :class="PLAN_STATUS_META[next.status].badge"
                @click="ui.openPlanCourse(next.uid, ui.courseModal.moduleName)"
              >
                {{ next.name }} · {{ PLAN_STATUS_META[next.status].label }}
              </button>
              <span v-if="!planFollows.length" class="text-xs text-slate-400">当前为该方向高阶终结课程</span>
            </div>
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
          <div class="text-xs font-semibold text-slate-700 mb-2">
            切换修读状态（实时同步到培养计划与树状图谱）
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="status in planStatusOptions"
              :key="status"
              class="px-2.5 py-1 rounded-lg text-xs border transition"
              :class="
                planItem.status === status
                  ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              "
              @click="setPlanStatus(status)"
            >
              {{ PLAN_STATUS_META[status].label }}
            </button>
          </div>
          <p class="text-[11px] text-slate-400 mt-2">
            该课程暂未关联课程库，状态仅用于培养计划与课程图谱展示。
          </p>
        </div>
      </div>

      <div
        class="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2"
      >
        <div v-if="course" class="flex flex-wrap items-center gap-2">
          <button
            class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
            @click="locate(course.id, 'graph')"
          >
            <Crosshair class="w-3.5 h-3.5" />
            在树状视图中定位
          </button>
          <button
            class="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium transition flex items-center gap-1.5"
            @click="locate(course.id, 'table')"
          >
            <MapPin class="w-3.5 h-3.5" />
            在常规视图中定位
          </button>
        </div>
        <span v-else class="text-[11px] text-slate-400">培养方案课程</span>
        <button
          class="px-3.5 py-2 rounded-xl bg-slate-200/70 hover:bg-slate-200 text-slate-700 text-xs font-medium transition"
          @click="close"
        >
          关闭
        </button>
      </div>
    </div>
  </div>
</template>
