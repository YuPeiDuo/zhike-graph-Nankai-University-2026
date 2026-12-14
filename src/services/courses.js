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
    if (c.custom) return;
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

/** 判断两门课程的周数范围是否有重叠 */
export function weeksOverlap(a, b) {
  const aStart = Number(a.weekStart) || 1;
  const aEnd = Number(a.weekEnd) || 20;
  const bStart = Number(b.weekStart) || 1;
  const bEnd = Number(b.weekEnd) || 20;
  return Math.max(aStart, bStart) <= Math.min(aEnd, bEnd);
}

/** 找出与目标课程时间冲突的在修课程（时间段重叠且周数范围重叠） */
export function findScheduleConflict(courses, major, course, slots = course.schedule || []) {
  return courses.find(
    (other) =>
      other.id !== course.id &&
      other.status === "in_progress" &&
      other.majors.includes(major) &&
      weeksOverlap(other, course) &&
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

/** 课程检索常规视图的筛选与排序：只展示专业必修 / 通识必修 / 专业选修三类课程 */
export function getFilteredTableCourses(courses, { query = "", filters, sortBy = "code" }) {
  const q = query.trim().toLowerCase();
  const f = filters;
  const list = courses.filter((c) => {
    if (c.category === "other") return false;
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
    if (!f.reqMajor && c.category === "required" && c.subCategory === "major") return false;
    if (!f.reqGeneral && c.category === "required" && c.subCategory === "general") return false;
    if (!f.elecMajor && c.category === "elective" && c.subCategory === "major") return false;
    if (!f.elecGeneral && c.category === "elective" && c.subCategory === "general") return false;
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

function resolvePlanItemStatus(courses, item, overrides = {}) {
  const linked = item.courseId ? getCourse(courses, item.courseId) : null;
  if (linked) return mapCourseStatusToPlan(linked.status);
  if (overrides[item.code] && Object.hasOwn(PLAN_STATUS_META, overrides[item.code])) {
    return overrides[item.code];
  }
  return Object.hasOwn(PLAN_STATUS_META, item.status) ? item.status : "pending";
}

function resolvePlanItemScore(courses, item) {
  const linked = item.courseId ? getCourse(courses, item.courseId) : null;
  if (linked) return linked.status === "mastered" && linked.score !== null ? linked.score : null;
  return item.status === "mastered" && item.score !== null && item.score !== undefined ? item.score : null;
}

/** 把培养方案中的一条课程补全为页面使用的课程项：状态/成绩读取课程库，其余取方案数据 */
function decoratePlanItem(courses, item, uid, overrides = {}) {
  return {
    ...item,
    uid,
    required: item.required !== false,
    status: resolvePlanItemStatus(courses, item, overrides),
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

function buildOfficialPlanModel(courses, plan, overrides = {}) {
  const modules = plan.modules.map((m) => ({
    id: m.id,
    name: m.name,
    kind: m.kind,
    requiredCredits: m.requiredCredits,
    courses: m.courses.map((c, idx) => decoratePlanItem(courses, c, `${m.id}-${idx}`, overrides))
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

function buildLibraryPlanModel(courses, major, overrides = {}) {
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
          `${d.id}-${c.id}`,
          overrides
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

export function buildPlanModel(courses, major, overrides = {}) {
  if (PLAN_2025_SE.major === major) return buildOfficialPlanModel(courses, PLAN_2025_SE, overrides);
  return buildLibraryPlanModel(courses, major, overrides);
}

// ---------------------------------------------------------------------------
// 课程知识图谱：按 8 个学期分列，通识 / 思政课程在下方单独一条路径
// 节点来自培养计划，连边来自课程库中真实的先修关系（prereqs）
// ---------------------------------------------------------------------------

const GENERAL_COURSE_CODES = new Set([
  "IPTD0024",
  "UPRC0001",
  "MHEC0003",
  "MITD0003",
  "MITD0005",
  "UPRC0003",
  "IPTD0025",
  "IPTD0013",
  "LITE0244",
  "IPTD0023",
  "IPTD0026"
]);

const CURRICULUM_SHORT_NAMES = {
  思想道德与法治: "思想道德",
  中国近现代史纲要: "史纲",
  马克思主义基本原理: "马原",
  毛泽东思想和中国特色社会主义理论体系概论: "毛概",
  习近平新时代中国特色社会主义思想概论: "习概",
  大学生心理健康: "心理健康",
  军事技能训练: "军事技能",
  新生研讨课: "新生研讨",
  高级语言编程实训2: "实训2",
  Python语言程序设计: "Python",
  人工智能物联网导论: "AIoT",
  "企业级AI软件设计与开发-理论与实践": "企业级AI",
  计算机组成原理实验: "组成实验",
  并行与分布式程序设计: "并行编程",
  数据库系统原理: "数据库",
  软件工程专业课导论: "软工导论",
  软件基础与文化概论: "软基文化",
  软件测试与维护: "软件测试",
  "高等数学（A类）I": "高数 I",
  "高等数学（A类）II": "高数 II",
  大学基础物理实验: "大物实验",
  "高级语言程序设计2-1": "高计2-1",
  "高级语言程序设计2-2": "高计2-2",
  概率论与数理统计: "概率论",
  机器学习导论: "机器学习",
  计算机组成原理: "组成原理",
  "大学物理学（一）": "大学物理",
  软件体系结构: "软件架构"
};

/** 构建课程检索的树状图谱数据：8 个学期列 + 通识/思政独立路径 */
export function buildCurriculumGraph(courses, major, overrides = {}) {
  const model = buildPlanModel(courses, major, overrides);
  const moduleNameByUid = {};
  model.modules.forEach((m) => {
    m.courses.forEach((c) => {
      moduleNameByUid[c.uid] = m.name;
    });
  });

  const items = model.items.map((item) => {
    const linked = item.courseId ? getCourse(courses, item.courseId) : null;
    return {
      ...item,
      id: item.code,
      shortName: linked?.shortName || CURRICULUM_SHORT_NAMES[item.name] || item.name,
      path: GENERAL_COURSE_CODES.has(item.code) ? "general" : "major",
      moduleName: moduleNameByUid[item.uid] || ""
    };
  });

  const byCode = new Map(items.map((item) => [item.code, item]));

  const edges = [];
  items.forEach((item) => {
    if (item.path === "general") return;
    (item.prereqs || []).forEach((code) => {
      const from = byCode.get(code);
      if (from && from.path === "major") edges.push({ from: from.code, to: item.code });
    });
  });

  return { items, edges, semesters: model.semesterCount, model };
}

/** 根据课程库中的课程 ID 找到图谱节点（用于从课程检索定位到图谱） */
export function findCurriculumNode(courses, major, courseId, overrides = {}) {
  return (
    buildCurriculumGraph(courses, major, overrides).items.find((item) => item.courseId === courseId) || null
  );
}

// ---------------------------------------------------------------------------
// 自定义课程：只在课程检索常规视图（与我的课表）中出现
// ---------------------------------------------------------------------------

const CUSTOM_CATEGORY_MAP = {
  majorRequired: { category: "required", subCategory: "major" },
  generalRequired: { category: "required", subCategory: "general" },
  majorElective: { category: "elective", subCategory: "major" },
  generalElective: { category: "elective", subCategory: "general" }
};

const CUSTOM_STATUS_SET = new Set(["mastered", "in_progress", "pending", "failed"]);

/** 校验周数范围（第 1-20 周） */
export function normalizeWeeks(weekStart, weekEnd) {
  const start = Number(weekStart);
  const end = Number(weekEnd);
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return { error: "请填写起始周和结束周", weekStart: 1, weekEnd: 16 };
  }
  if (start < 1 || start > 20 || end < 1 || end > 20) {
    return { error: "周数需在第 1 周到第 20 周之间", weekStart: 1, weekEnd: 16 };
  }
  if (start > end) {
    return { error: "起始周不能晚于结束周", weekStart: 1, weekEnd: 16 };
  }
  return { error: "", weekStart: start, weekEnd: end };
}

/** 校验上课时间段列表：格式、节次范围、时间段之间不能重叠 */
export function normalizeSlots(slots) {
  if (!Array.isArray(slots) || !slots.length) {
    return { error: "请至少填写一个上课时间段", slots: [] };
  }
  const cleaned = [];
  for (const slot of slots) {
    const day = Number(slot.day);
    const start = Number(slot.start);
    const span = Number(slot.span) || 1;
    if (!day || !start) return { error: "请填写完整的上课时间", slots: [] };
    if (day < 1 || day > 7) return { error: "上课星期无效", slots: [] };
    if (start < 1 || start > 14 || start + span - 1 > 14) {
      return { error: "上课节次超出课表范围", slots: [] };
    }
    cleaned.push({ day, start, span });
  }
  for (let i = 0; i < cleaned.length; i += 1) {
    for (let j = i + 1; j < cleaned.length; j += 1) {
      const a = cleaned[i];
      const b = cleaned[j];
      if (a.day === b.day && a.start < b.start + b.span && b.start < a.start + a.span) {
        return { error: "同一课程的时间段之间有重叠", slots: [] };
      }
    }
  }
  return { error: "", slots: cleaned };
}

/** 找出与给定时间段冲突的课程（支持多个时间段，逐段检查） */
function findSlotsConflict(courses, major, target, slots) {
  for (const slot of slots) {
    const conflict = findScheduleConflict(
      courses,
      major,
      { id: target.id, weekStart: target.weekStart, weekEnd: target.weekEnd },
      [slot]
    );
    if (conflict) return conflict;
  }
  return null;
}

/** 创建一门自定义课程；返回 { error, course } */
export function addCustomCourse(courses, major, payload = {}) {
  const name = String(payload.name || "").trim();
  if (!name) return { error: "请输入课程名称", course: null };

  const credits = Number(payload.credits);
  if (!Number.isFinite(credits) || credits <= 0) return { error: "请输入有效的学分", course: null };

  const category = CUSTOM_CATEGORY_MAP[payload.categoryKey];
  if (!category) return { error: "请选择课程类别", course: null };

  if (!CUSTOM_STATUS_SET.has(payload.status)) return { error: "请选择修读状态", course: null };

  const weeks = normalizeWeeks(payload.weekStart ?? 1, payload.weekEnd ?? 16);
  if (weeks.error) return { error: weeks.error, course: null };

  const hasSlotPayload =
    Array.isArray(payload.slots) && payload.slots.length > 0
      ? true
      : payload.day != null && payload.start != null;
  const slotsInput = Array.isArray(payload.slots)
    ? payload.slots
    : hasSlotPayload
      ? [{ day: payload.day, start: payload.start, span: payload.span }]
      : [];

  let schedule = [];
  if (slotsInput.length) {
    const checked = normalizeSlots(slotsInput);
    if (checked.error) return { error: checked.error, course: null };
    schedule = checked.slots;
  }
  if (payload.status === "in_progress" && !schedule.length) {
    return { error: "在修课程需要指定上课时间", course: null };
  }
  if (payload.status === "in_progress") {
    const conflict = findSlotsConflict(
      courses,
      major,
      { id: "__new_custom__", weekStart: weeks.weekStart, weekEnd: weeks.weekEnd },
      schedule
    );
    if (conflict) return { error: `与《${conflict.shortName}》上课时间冲突，创建失败`, course: null };
  }

  const course = {
    id: `CUSTOM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    code: "自定义",
    name,
    shortName: name.length > 6 ? `${name.slice(0, 6)}…` : name,
    college: "自定义课程",
    teacher: "—",
    credits: Math.round(credits * 10) / 10,
    semester: 0,
    category: category.category,
    subCategory: category.subCategory,
    inPlan: false,
    inGraph: false,
    isPE: false,
    isE: false,
    custom: true,
    majors: [major],
    prereqs: [],
    status: payload.status,
    score: payload.status === "mastered" ? 85 : null,
    layer: 0,
    row: 0,
    room: "自定义",
    schedule,
    weekStart: weeks.weekStart,
    weekEnd: weeks.weekEnd,
    skipWeeks: [],
    desc: "课程检索中手动添加的自定义课程，仅用于本机演示。"
  };
  courses.push(course);
  return { error: "", course };
}

/** 修改一门在修课程的上课时间与周数（对所有周生效）；返回空字符串表示成功 */
export function updateCourseSchedule(courses, major, course, payload = {}) {
  if (!course) return "课程不存在";
  const weeks = normalizeWeeks(payload.weekStart, payload.weekEnd);
  if (weeks.error) return weeks.error;
  const checked = normalizeSlots(payload.slots);
  if (checked.error) return checked.error;
  if (course.status === "in_progress") {
    const conflict = findSlotsConflict(
      courses,
      major,
      { id: course.id, weekStart: weeks.weekStart, weekEnd: weeks.weekEnd },
      checked.slots
    );
    if (conflict) return `与《${conflict.shortName}》上课时间冲突`;
  }
  course.schedule = checked.slots;
  course.weekStart = weeks.weekStart;
  course.weekEnd = weeks.weekEnd;
  course.skipWeeks = (course.skipWeeks || []).filter(
    (week) => week >= weeks.weekStart && week <= weeks.weekEnd
  );
  return "";
}

/** 在某一周移除课程（只影响这一周） */
export function skipCourseWeek(course, week) {
  if (!course) return "课程不存在";
  if (!Array.isArray(course.skipWeeks)) course.skipWeeks = [];
  if (!course.skipWeeks.includes(week)) course.skipWeeks.push(week);
  return "";
}

/** 恢复某一周被移除的课程 */
export function restoreCourseWeek(course, week) {
  if (!course) return "课程不存在";
  if (Array.isArray(course.skipWeeks)) {
    course.skipWeeks = course.skipWeeks.filter((item) => item !== week);
  }
  return "";
}

/** 删除自定义课程 */
export function removeCustomCourse(courses, id) {
  const index = courses.findIndex((c) => c.id === id && c.custom);
  if (index === -1) return "课程不存在";
  courses.splice(index, 1);
  return "";
}
