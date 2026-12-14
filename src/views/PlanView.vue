<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { Network } from "lucide-vue-next";
import { useCourseStore } from "@/stores/courses";
import { useUserStore } from "@/stores/user";
import { useUiStore } from "@/stores/ui";
import { buildPlanModel } from "@/services/courses";
import { formatCredits } from "@/services/utils";
import StatCard from "@/components/StatCard.vue";
import ModuleProgress from "@/components/ModuleProgress.vue";
import PlanSemesterRow from "@/components/PlanSemesterRow.vue";
import PlanModuleTable from "@/components/PlanModuleTable.vue";

const router = useRouter();
const courseStore = useCourseStore();
const user = useUserStore();
const ui = useUiStore();

const model = computed(() => buildPlanModel(courseStore.courses, user.major, courseStore.planStatus));
const totals = computed(() => model.value.totals);
const semesters = computed(() => Array.from({ length: model.value.semesterCount }, (_, i) => i + 1));
const mode = computed(() => (ui.planViewMode === "module" ? "module" : "semester"));

const subtitle = computed(() =>
  model.value.official
    ? `${model.value.subtitle} · 学制 4 年 · 全程总计 ${formatCredits(model.value.officialTotal)} 学分`
    : model.value.subtitle
);

const note = computed(() =>
  model.value.official
    ? `本页按需求未列入公共英语选修、国际学分课程、通识选修模块、体育课程，以及公能实践、形势与政策、艺术审美、四史选修与哲学导论等课程；学校方案全程总计 ${formatCredits(
        model.value.officialTotal
      )} 学分，本页课程口径应修 ${formatCredits(totals.value.requiredCredits)} 学分。已录入课程库的课程（如数据结构、操作系统、概率论与数理统计）会与「课程检索」中的模拟修读状态实时联动。`
    : "数据来源：课程库中标记为「培养计划」的课程；修读状态与「课程检索」实时联动。"
);

function openPlanCourse(item) {
  if (item.courseId && courseStore.courseById(item.courseId)) {
    ui.openCourse(item.courseId);
    return;
  }
  const module = model.value.modules.find((m) => m.courses.some((c) => c.uid === item.uid));
  ui.openPlanCourse(item.uid, module?.name || "");
}

function goGraph() {
  router.push({ name: "search", query: { view: "graph" } });
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-slate-900">{{ user.major }} · 培养计划总览</h1>
        <p class="text-xs text-slate-500 mt-0.5">{{ subtitle }}</p>
        <p class="text-[11px] text-slate-400 mt-1">
          共 {{ semesters.length }} 个学期 · {{ model.items.length }} 门课程 ·
          点击课程可查看学分、开课学期与修读状态
        </p>
      </div>
      <button
        class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium flex items-center gap-1.5 shadow-sm transition"
        @click="goGraph"
      >
        <Network class="w-4 h-4" />
        查看课程知识图谱
      </button>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <StatCard
        label="已获学分 / 应修学分"
        :value="formatCredits(totals.earnedCredits)"
        :suffix="`/ ${formatCredits(totals.requiredCredits)} 学分 (${model.pct}%)`"
        tone="slate"
        :progress="model.pct"
      />
      <StatCard
        label="在修学分"
        :value="formatCredits(totals.inProgressCredits)"
        :suffix="`学分 (${totals.inProgressCount} 门)`"
        tone="blue"
        :hint="`已修 ${totals.earnedCount} 门 · 待修 ${totals.pendingCount} 门`"
      />
      <StatCard
        label="已通过课程均分"
        :value="model.avgScore"
        suffix="分"
        tone="emerald"
        :hint="`共 ${totals.scoredCount} 门已修课程计入均分`"
      />
      <StatCard
        label="预警与待修"
        :value="totals.failedCount"
        suffix="门需巩固"
        :tone="totals.failedCount ? 'rose' : 'emerald'"
        :hint="`待修 ${formatCredits(totals.pendingCredits)} 学分（含选修备选）`"
      />
    </div>

    <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <h2 class="text-sm font-semibold text-slate-900">模块学分完成度</h2>
        <span class="text-[11px] text-slate-400">按培养方案模块统计：已修 / 应修</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        <ModuleProgress
          v-for="(module, index) in model.modules"
          :key="module.id"
          :module="module"
          :index="index"
        />
      </div>
    </div>

    <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 class="text-sm font-semibold text-slate-900">培养计划明细</h2>
          <p class="text-[11px] text-slate-400 mt-0.5">
            {{
              mode === "module"
                ? "按模块列出全部课程、学分、开课学期与必修标记"
                : `按 ${semesters.length} 个学期展示课程安排，卡片上标注必修 / 选修与已修 / 在修 / 未修`
            }}
          </p>
        </div>
        <div class="inline-flex items-center rounded-lg bg-slate-100 p-0.5 text-xs">
          <button
            class="px-3 py-1.5 rounded-md transition"
            :class="
              mode === 'semester'
                ? 'bg-white text-slate-900 font-semibold shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            "
            @click="ui.planViewMode = 'semester'"
          >
            按学期
          </button>
          <button
            class="px-3 py-1.5 rounded-md transition"
            :class="
              mode === 'module'
                ? 'bg-white text-slate-900 font-semibold shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            "
            @click="ui.planViewMode = 'module'"
          >
            按模块明细
          </button>
        </div>
      </div>

      <div v-if="mode === 'semester'" class="space-y-2.5">
        <PlanSemesterRow
          v-for="semester in semesters"
          :key="semester"
          :model="model"
          :semester="semester"
          @open="openPlanCourse"
        />
      </div>
      <PlanModuleTable v-else :model="model" @open="openPlanCourse" />

      <p class="text-[11px] leading-relaxed text-slate-400 mt-4 pt-3 border-t border-slate-100">{{ note }}</p>
    </div>
  </div>
</template>
