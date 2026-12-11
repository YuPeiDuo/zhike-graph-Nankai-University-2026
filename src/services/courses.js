/**
 * 智课图谱 · 课程业务逻辑（纯函数）
 * 所有函数都显式接收课程数组与用户专业，不依赖全局状态，方便测试与复用。
 */
import { STATUS_META } from "@/data/courses";
import { PLAN_2025_SE, PLAN_STATUS_META } from "@/data/plan";

export function getCourse(courses, id) {
  return courses.find((c) => c.id === id);
}

export function getFollowUps(courses, id) {
  return courses.filter((c) => c.prereqs.includes(id));
}

export function getCategoryLabel(c) {
  if (c.isPE) return "体育课程";
  if (c.isE) return "通识选修(e课)";
  if (c.category === "required" && c.subCategory === "major") return "专业必修";
  if (c.category === "required" && c.subCategory === "general") return "通识必修";
  if (c.category === "elective" && c.subCategory === "major") return "专业选修";
  if (c.category === "elective" && c.subCategory === "general") return "通识选修";
  return "其他课程";
}

/** 依据先修完成情况重算未选课程的解锁状态 */
export function recomputeUnlocks(courses) {
  courses.forEach((c) => {
    if (c.status === "mastered" || c.status === "in_progress" || c.status === "failed") return;
    const allMet = c.prereqs.every((pid) => {
      const p = getCourse(courses, pid);
      return p && p.status === "mastered";
    });
    if (!allMet) {
      c.status = "locked";
    } else if (c.status === "locked") {
      c.status = c.category === "required" && c.inPlan ? "recommended" : "available";
    }
  });
}

/** 找出与目标课程时间冲突的在修课程 */
export function findScheduleConflict(courses, major, course, slots = course.schedule || []) {
  return courses.find(
    (other) =>
      other.id !== course.id &&
      other.status === "in_progress" &&
      other.majors.includes(major) &&
      (other.schedule || []).some((a) =>
        slots.some((b) => a.day === b.day && a.start < b.start + b.span && b.start < a.start + a.span)
      )
  );
}

/** 校验并切换课程修读状态；返回空字符串表示成功，否则返回错误提示 */
export function setCourseStatus(courses, major, course, status) {
  if (!course || !Object.hasOwn(STATUS_META, status)) return "无效课程或状态";
  if (course.status === status) return "";
  const eligible = course.prereqs.every((id) => getCourse(courses, id)?.status === "mastered");
  if (["mastered", "in_progress", "available", "recommended"].includes(status) && !eligible) {
    return "先修课程尚未全部掌握";
  }
  if (course.status === "mastered" && status !== "mastered") {
    const dependent = getFollowUps(courses, course.id).find((c) =>
      ["mastered", "in_progress"].includes(c.status)
    );
    if (dependent) return `《${dependent.shortName}》已修或在修，请先调整后续课程状态`;
  }
  if (status === "in_progress") {
    if (!course.majors.includes(major)) return "该课程不属于当前专业，无法加入课表";
    const slots = course.schedule?.length ? course.schedule : [{ day: 5, start: 8, span: 2 }];
    const conflict = findScheduleConflict(courses, major, course, slots);
    if (conflict) return `与《${conflict.shortName}》的上课时间冲突`;
    if (course.status === "failed") course.retakeScore = course.score;
    course.schedule = slots;
  } else if (
    course.status === "in_progress" &&
    course.retakeScore != null &&
    ["available", "recommended"].includes(status)
  ) {
    // 取消重修应恢复挂科记录，而非变为普通可选课
    course.status = "failed";
    course.score = course.retakeScore;
    delete course.retakeScore;
    recomputeUnlocks(courses);
    return "";
  }
  course.status = status;
  if (status === "mastered") course.score = course.score >= 60 ? course.score : 88;
  else if (status === "failed") course.score = course.score !== null && course.score < 60 ? course.score : 54;
  else course.score = null;
  if (status !== "in_progress") delete course.retakeScore;
  recomputeUnlocks(courses);
  return "";
}

export function dropCourse(courses, major, course) {
  if (!course || course.status !== "in_progress") return "该课程不在当前课表中";
  return setCourseStatus(
    courses,
    major,
    course,
    course.category === "required" && course.inPlan ? "recommended" : "available"
  );
}

/** 课程检索常规视图的筛选与排序 */
export function getFilteredTableCourses(
  courses,
  { query = "", filters, tableMajor = "全部专业", sortBy = "code" }
) {
  const q = query.trim().toLowerCase();
  const f = filters;
  const list = courses.filter((c) => {
    if (tableMajor !== "全部专业" && !c.majors.includes(tableMajor)) return false;
    if (
      q &&
      !(
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.shortName.toLowerCase().includes(q) ||
        c.teacher.toLowerCase().includes(q)
      )
    ) {
      return false;
    }
    if (f.onlyMastered && c.status !== "mastered") return false;
    if (c.category === "required" && c.subCategory === "major" && !f.reqMajor) return false;
    if (c.category === "required" && c.subCategory === "general" && !f.reqGeneral) return false;
    if (c.category === "elective" && c.subCategory === "major" && !f.elecMajor) return false;
    if (c.category === "elective" && c.subCategory === "general" && !f.elecGeneral) return false;
    if (c.category === "other" && !f.other) return false;
    return true;
  });

  list.sort((a, b) => {
    if (sortBy === "code") return a.code.localeCompare(b.code);
    if (sortBy === "name") return a.name.localeCompare(b.name, "zh-CN");
    if (sortBy === "college") return a.college.localeCompare(b.college, "zh-CN");
    if (sortBy === "semester") return a.semester - b.semester;
    return 0;
  });
  return list;
}

/** 图谱中可见的课程 */
export function getGraphCourses(courses, { major, showPE }) {
  return courses.filter((c) => {
    if (c.inGraph === false) return false;
    if (!c.majors.includes(major)) return false;
    if (c.isPE && !showPE) return false;
    return true;
  });
}

/** 课程库口径的培养计划统计（其他专业回退使用） */
export function getPlanSummary(courses, major) {
  const planCourses = courses.filter((c) => c.inPlan && c.majors.includes(major));
  const totalCredits = planCourses.reduce((s, c) => s + c.credits, 0);
  const earnedCredits = planCourses.filter((c) => c.status === "mastered").reduce((s, c) => s + c.credits, 0);
  const inProgCredits = planCourses
    .filter((c) => c.status === "in_progress")
    .reduce((s, c) => s + c.credits, 0);
  const pct = totalCredits ? Math.round((earnedCredits / totalCredits) * 100) : 0;
  const scored = planCourses.filter((c) => c.status === "mastered" && c.score !== null && c.score >= 60);
  const avgScore = scored.length
    ? (scored.reduce((s, c) => s + c.score, 0) / scored.length).toFixed(1)
    : "--";
  const failedCount = planCourses.filter((c) => c.status === "failed").length;
  return { planCourses, totalCredits, earnedCredits, inProgCredits, pct, scored, avgScore, failedCount };
}

// ---------------------------------------------------------------------------
// 培养计划（按学期 / 按模块展示）
// 软件工程专业使用培养方案原始数据（src/data/plan.js），其他专业由课程库中
// 培养计划课程实时生成，保证三个演示专业都能正常打开培养计划页。
// ---------------------------------------------------------------------------

export function sumPlanCredits(list) {
  return Math.round(list.reduce((s, c) => s + (Number(c.credits) || 0), 0) * 10) / 10;
}

export function mapCourseStatusToPlan(status) {
  if (status === "mastered" || status === "in_progress" || status === "failed") return status;
  return "pending";
}

function resolvePlanItemStatus(courses, item) {
  const linked = item.courseId ? getCourse(courses, item.courseId) : null;
  if (linked) return mapCourseStatusToPlan(linked.status);
  return Object.hasOwn(PLAN_STATUS_META, item.status) ? item.status : "pending";
}

function resolvePlanItemScore(courses, item) {
  const linked = item.courseId ? getCourse(courses, item.courseId) : null;
  if (linked) return linked.status === "mastered" && linked.score !== null ? linked.score : null;
  return item.status === "mastered" && item.score !== null && item.score !== undefined ? item.score : null;
}

/** 把培养方案中的一条课程补全为页面使用的课程项：状态/成绩读取课程库，其余取方案数据 */
function decoratePlanItem(courses, item, uid) {
  return {
    ...item,
    uid,
    required: item.required !== false,
    status: resolvePlanItemStatus(courses, item),
    score: resolvePlanItemScore(courses, item)
  };
}

function finalizePlanModel(model) {
  const items = model.modules.flatMap((m) => m.courses);
  const uidMap = {};
  items.forEach((item) => {
    uidMap[item.uid] = item;
  });

  const earned = items.filter((i) => i.status === "mastered");
  const inProgress = items.filter((i) => i.status === "in_progress");
  const failed = items.filter((i) => i.status === "failed");
  const pending = items.filter((i) => i.status === "pending");
  const scored = earned.filter((i) => i.score !== null && i.score !== undefined);

  const totals = {
    listedCredits: sumPlanCredits(items),
    requiredCredits: Math.round(model.modules.reduce((s, m) => s + m.requiredCredits, 0) * 10) / 10,
    earnedCredits: sumPlanCredits(earned),
    inProgressCredits: sumPlanCredits(inProgress),
    failedCredits: sumPlanCredits(failed),
    pendingCredits: sumPlanCredits(pending),
    earnedCount: earned.length,
    inProgressCount: inProgress.length,
    failedCount: failed.length,
    pendingCount: pending.length,
    scoredCount: scored.length
  };
  const avgScore = scored.length
    ? (scored.reduce((s, i) => s + i.score, 0) / scored.length).toFixed(1)
    : "--";
  const pct = totals.requiredCredits
    ? Math.min(100, Math.round((totals.earnedCredits / totals.requiredCredits) * 100))
    : 0;
  const semesterCount = items.length ? Math.max(...items.map((i) => Number(i.semester) || 1)) : 1;

  return { ...model, items, uidMap, totals, avgScore, pct, semesterCount };
}

function buildOfficialPlanModel(courses, plan) {
  const modules = plan.modules.map((m) => ({
    id: m.id,
    name: m.name,
    kind: m.kind,
    requiredCredits: m.requiredCredits,
    courses: m.courses.map((c, idx) => decoratePlanItem(courses, c, `${m.id}-${idx}`))
  }));
  return finalizePlanModel({
    official: true,
    major: plan.major,
    college: plan.college,
    year: plan.year,
    title: plan.title,
    subtitle: plan.subtitle,
    officialTotal: plan.officialTotal,
    currentSemester: plan.currentSemester,
    modules
  });
}

function buildLibraryPlanModel(courses, major) {
  const planCourses = getPlanSummary(courses, major).planCourses;
  const defs = [
    {
      id: "major-required",
      name: "专业必修",
      kind: "专业必修",
      test: (c) => c.category === "required" && c.subCategory === "major"
    },
    {
      id: "general-required",
      name: "通识必修",
      kind: "通识必修",
      test: (c) => c.category === "required" && c.subCategory === "general"
    },
    {
      id: "major-elective",
      name: "专业选修",
      kind: "专业选修",
      test: (c) => c.category === "elective" && c.subCategory === "major"
    },
    {
      id: "other",
      name: "通识选修 / 体育 / e课",
      kind: "其他",
      test: (c) => c.isPE || c.isE || (c.category === "elective" && c.subCategory === "general")
    }
  ];
  const modules = defs
    .map((d) => {
      const list = planCourses.filter(d.test).map((c) =>
        decoratePlanItem(
          courses,
          {
            code: c.code,
            name: c.name,
            credits: c.credits,
            semester: c.semester,
            semesterText: String(c.semester),
            required: c.category === "required" || c.isPE,
            college: c.college,
            courseId: c.id,
            status: mapCourseStatusToPlan(c.status),
            score: c.score,
            group: ""
          },
          `${d.id}-${c.id}`
        )
      );
      return { id: d.id, name: d.name, kind: d.kind, requiredCredits: sumPlanCredits(list), courses: list };
    })
    .filter((m) => m.courses.length);

  return finalizePlanModel({
    official: false,
    major,
    college: "",
    year: "",
    title: `${major} · 培养计划总览`,
    subtitle: "该专业暂未录入官方培养方案，以下数据由课程库中的培养计划课程实时生成",
    officialTotal: null,
    currentSemester: 5,
    modules
  });
}

export function buildPlanModel(courses, major) {
  if (PLAN_2025_SE.major === major) return buildOfficialPlanModel(courses, PLAN_2025_SE);
  return buildLibraryPlanModel(courses, major);
}
