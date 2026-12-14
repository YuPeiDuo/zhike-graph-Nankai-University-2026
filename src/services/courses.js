/** 智课图谱 · 课程业务逻辑（课程全部由用户自己添加） */
import { CATEGORY_MAP, MODULE_MAP, MODULE_OPTIONS, STATUS_META } from "@/data/courses";

export const FILTER_KEYS = {
  majorRequired: "reqMajor",
  generalRequired: "reqGeneral",
  majorElective: "elecMajor",
  generalElective: "elecGeneral"
};

export function getCourse(courses, id) {
  return courses.find((course) => course.id === id) || null;
}

export function getFollowUps(courses, id) {
  return courses.filter((course) => (course.prereqs || []).includes(id));
}

export function getCategoryLabel(course) {
  return CATEGORY_MAP[course?.categoryKey]?.label || "—";
}

export function getModuleLabel(course) {
  return MODULE_MAP[course?.moduleKey]?.label || "—";
}

export function isRequiredCourse(course) {
  return course?.categoryKey === "majorRequired" || course?.categoryKey === "generalRequired";
}

export function sumPlanCredits(list) {
  return Math.round(list.reduce((sum, item) => sum + (Number(item.credits) || 0), 0) * 10) / 10;
}

function round1(value) {
  return Math.round(Number(value) * 10) / 10;
}

/** 判断两门课程的周数范围是否有重叠 */
export function weeksOverlap(a, b) {
  const aStart = Number(a.weekStart) || 1;
  const aEnd = Number(a.weekEnd) || 20;
  const bStart = Number(b.weekStart) || 1;
  const bEnd = Number(b.weekEnd) || 20;
  return Math.max(aStart, bStart) <= Math.min(aEnd, bEnd);
}

/** 课程在某一周是否上课 */
export function courseInWeek(course, week) {
  const start = Number(course.weekStart) || 1;
  const end = Number(course.weekEnd) || 20;
  if (week < start || week > end) return false;
  return !(course.skipWeeks || []).includes(week);
}

/** 找出与目标课程时间冲突的在修课程（时间段重叠且周数范围重叠） */
export function findScheduleConflict(courses, course, slots = course.schedule || []) {
  return courses.find(
    (other) =>
      other.id !== course.id &&
      other.status === "in_progress" &&
      weeksOverlap(other, course) &&
      (other.schedule || []).some((a) =>
        slots.some((b) => a.day === b.day && a.start < b.start + b.span && b.start < a.start + a.span)
      )
  );
}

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

function hasAncestor(courses, startId, targetId) {
  const stack = [startId];
  const visited = new Set();
  while (stack.length) {
    const id = stack.pop();
    if (visited.has(id)) continue;
    visited.add(id);
    if (id === targetId) return true;
    const course = getCourse(courses, id);
    if (course) stack.push(...(course.prereqs || []));
  }
  return false;
}

/** 校验先修关系：最多 9 个、不能重复、不能选自己、不能形成环 */
export function normalizePrereqs(courses, courseId, prereqIds = []) {
  const input = Array.isArray(prereqIds) ? prereqIds : [];
  const cleaned = [];
  for (const raw of input) {
    const id = String(raw || "").trim();
    if (!id) continue;
    if (id === courseId) return { error: "不能把课程自身设为先修课程", prereqs: [] };
    if (!getCourse(courses, id)) return { error: "先修课程不存在", prereqs: [] };
    if (cleaned.includes(id)) return { error: "先修课程不能重复", prereqs: [] };
    cleaned.push(id);
    if (cleaned.length > 9) return { error: "最多设置 9 个先修课程", prereqs: [] };
  }
  if (courseId) {
    for (const id of cleaned) {
      if (hasAncestor(courses, id, courseId)) {
        return { error: "先修关系不能形成环", prereqs: [] };
      }
    }
  }
  return { error: "", prereqs: cleaned };
}

function validateCourse(courses, payload, currentCourseId = null) {
  const name = String(payload.name ?? "").trim();
  const code = String(payload.code ?? "").trim();
  const credits = Number(payload.credits);
  const teacher = String(payload.teacher ?? "").trim();
  const ta = String(payload.ta ?? "").trim();
  const semester = Number(payload.semester);
  const categoryKey = payload.categoryKey;
  const moduleKey = payload.moduleKey;
  const status = payload.status;

  if (!name) return { error: "请输入课程名称" };
  if (name.length > 40) return { error: "课程名称不能超过 40 个字符" };
  if (!code) return { error: "请输入课程代码" };
  if (code.length > 20) return { error: "课程代码不能超过 20 个字符" };
  if (
    courses.some(
      (course) =>
        course.id !== currentCourseId && (course.code || "").trim().toLowerCase() === code.toLowerCase()
    )
  ) {
    return { error: "课程代码已存在" };
  }
  if (!Number.isFinite(credits) || credits <= 0 || credits > 20) return { error: "请输入有效的学分" };
  if (!CATEGORY_MAP[categoryKey]) return { error: "请选择课程类别" };
  if (!MODULE_MAP[moduleKey]) return { error: "请选择课程类型" };
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    return { error: "请选择第 1-8 学期" };
  }
  if (!Object.hasOwn(STATUS_META, status)) return { error: "请选择修读状态" };
  if (teacher.length > 30 || ta.length > 30) return { error: "教师 / 助教姓名不能超过 30 个字符" };

  let score = null;
  if (status === "mastered") {
    const value = Number(payload.score);
    if (
      payload.score === "" ||
      payload.score === null ||
      payload.score === undefined ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 100
    ) {
      return { error: "已修课程请填写 0-100 的成绩" };
    }
    score = round1(value);
  } else if (status === "failed") {
    if (payload.score !== "" && payload.score !== null && payload.score !== undefined) {
      const value = Number(payload.score);
      if (!Number.isFinite(value) || value < 0 || value > 100) {
        return { error: "成绩请填写 0-100 的数字" };
      }
      score = round1(value);
    }
  }

  const weeks = normalizeWeeks(payload.weekStart ?? 1, payload.weekEnd ?? 16);
  if (weeks.error) return { error: weeks.error };

  const slotsInput = Array.isArray(payload.slots)
    ? payload.slots.filter((slot) => slot && (slot.day || slot.start))
    : [];
  let slots = [];
  if (slotsInput.length) {
    const checked = normalizeSlots(slotsInput);
    if (checked.error) return { error: checked.error };
    slots = checked.slots;
  }
  if (status === "in_progress" && !slots.length) {
    return { error: "在修课程需要指定上课时间" };
  }
  if (status === "in_progress") {
    for (const slot of slots) {
      const conflict = findScheduleConflict(
        courses,
        {
          id: currentCourseId || "__new_course__",
          weekStart: weeks.weekStart,
          weekEnd: weeks.weekEnd
        },
        [slot]
      );
      if (conflict) return { error: `与《${conflict.name}》上课时间冲突` };
    }
  }

  const prereqResult = normalizePrereqs(courses, currentCourseId, payload.prereqs);
  if (prereqResult.error) return { error: prereqResult.error };

  return {
    error: "",
    data: {
      name,
      code,
      credits: round1(credits),
      categoryKey,
      moduleKey,
      semester,
      status,
      score,
      teacher,
      ta,
      schedule: slots,
      weekStart: weeks.weekStart,
      weekEnd: weeks.weekEnd,
      prereqs: prereqResult.prereqs
    }
  };
}

function shortNameOf(name) {
  return name.length > 6 ? `${name.slice(0, 6)}…` : name;
}

/** 新增课程；返回 { error, course } */
export function createCourse(courses, payload = {}) {
  const checked = validateCourse(courses, payload, null);
  if (checked.error) return { error: checked.error, course: null };
  let id = `c_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  while (getCourse(courses, id)) id += "_";
  const course = {
    id,
    ...checked.data,
    shortName: shortNameOf(checked.data.name),
    skipWeeks: [],
    createdAt: new Date().toISOString()
  };
  courses.push(course);
  return { error: "", course };
}

/** 修改课程；返回空字符串表示成功 */
export function updateCourse(courses, course, payload = {}) {
  if (!course) return "课程不存在";
  const checked = validateCourse(courses, payload, course.id);
  if (checked.error) return checked.error;
  Object.assign(course, checked.data);
  course.shortName = shortNameOf(course.name);
  course.skipWeeks = (course.skipWeeks || []).filter(
    (week) => week >= course.weekStart && week <= course.weekEnd
  );
  return "";
}

/** 删除课程，同时清理其他课程的先修引用 */
export function deleteCourse(courses, id) {
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) return "课程不存在";
  courses.splice(index, 1);
  courses.forEach((course) => {
    if (Array.isArray(course.prereqs)) course.prereqs = course.prereqs.filter((pre) => pre !== id);
  });
  return "";
}

/** 课程检索常规视图的筛选与排序 */
export function getFilteredTableCourses(courses, { query = "", filters = {}, sortBy = "code" } = {}) {
  const q = String(query || "")
    .trim()
    .toLowerCase();
  const list = courses.filter((course) => {
    const filterKey = FILTER_KEYS[course.categoryKey];
    if (filterKey && filters[filterKey] === false) return false;
    if (!q) return true;
    return [
      course.name,
      course.code,
      course.teacher,
      course.ta,
      getModuleLabel(course),
      getCategoryLabel(course)
    ].some((text) =>
      String(text || "")
        .toLowerCase()
        .includes(q)
    );
  });

  return list.sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name, "zh-CN");
    if (sortBy === "module")
      return getModuleLabel(a).localeCompare(getModuleLabel(b), "zh-CN") || a.semester - b.semester;
    if (sortBy === "semester") return a.semester - b.semester || (a.code || "").localeCompare(b.code || "");
    return (a.code || "").localeCompare(b.code || "");
  });
}

// ---------------------------------------------------------------------------
// 培养计划模型：完全由用户添加的课程生成（初始为空）
// ---------------------------------------------------------------------------

export function buildPlanModel(courses, major = "") {
  const items = courses.map((course) => ({
    uid: course.id,
    courseId: course.id,
    code: course.code,
    name: course.name,
    credits: course.credits,
    semester: Number(course.semester) || 1,
    semesterText: String(course.semester || ""),
    required: isRequiredCourse(course),
    college: course.teacher || "—",
    status: course.status,
    score: course.score ?? null,
    categoryKey: course.categoryKey,
    moduleKey: course.moduleKey,
    teacher: course.teacher || "",
    ta: course.ta || "",
    prereqs: course.prereqs || [],
    term: "",
    group: ""
  }));

  const modules = MODULE_OPTIONS.map((option) => {
    const list = items.filter((item) => item.moduleKey === option.value);
    return {
      id: option.value,
      name: option.label,
      kind: option.kind,
      requiredCredits: sumPlanCredits(list),
      courses: list
    };
  });

  const uidMap = {};
  items.forEach((item) => {
    uidMap[item.uid] = item;
  });

  const earned = items.filter((item) => item.status === "mastered");
  const inProgress = items.filter((item) => item.status === "in_progress");
  const failed = items.filter((item) => item.status === "failed");
  const pending = items.filter((item) => item.status === "pending");
  const scored = earned.filter(
    (item) => item.score !== null && item.score !== undefined && Number.isFinite(Number(item.score))
  );
  const totalCredits = sumPlanCredits(items);

  const totals = {
    listedCredits: totalCredits,
    requiredCredits: totalCredits,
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
    ? (scored.reduce((sum, item) => sum + Number(item.score), 0) / scored.length).toFixed(1)
    : "0";
  const pct = totals.requiredCredits
    ? Math.min(100, Math.round((totals.earnedCredits / totals.requiredCredits) * 100))
    : 0;

  return {
    official: false,
    major,
    title: `${major} · 培养计划总览`,
    subtitle: "由你添加的课程实时生成，初始为空",
    modules,
    items,
    uidMap,
    totals,
    avgScore,
    pct,
    semesterCount: 8,
    officialTotal: null
  };
}

// ---------------------------------------------------------------------------
// 课程知识图谱：8 个学期分列，所有课程放在对应学期的最后位置
// ---------------------------------------------------------------------------

export function buildCurriculumGraph(courses) {
  const items = courses.map((course) => ({
    id: course.id,
    uid: course.id,
    courseId: course.id,
    code: course.code,
    name: course.name,
    shortName: course.shortName || shortNameOf(course.name),
    semester: Number(course.semester) || 1,
    credits: course.credits,
    status: course.status,
    required: isRequiredCourse(course),
    categoryKey: course.categoryKey,
    moduleKey: course.moduleKey,
    teacher: course.teacher || "",
    ta: course.ta || "",
    prereqs: course.prereqs || []
  }));

  const ids = new Set(items.map((item) => item.id));
  const edges = [];
  items.forEach((item) => {
    (item.prereqs || []).forEach((preId) => {
      if (ids.has(preId)) edges.push({ from: preId, to: item.id });
    });
  });

  return { items, edges, semesters: 8 };
}

export function findCurriculumNode(courses, courseId) {
  return buildCurriculumGraph(courses).items.find((item) => item.id === courseId) || null;
}

/** 修改课程的上课时间与周数（对所有周生效）；返回空字符串表示成功 */
export function updateCourseSchedule(courses, course, payload = {}) {
  if (!course) return "课程不存在";
  const weeks = normalizeWeeks(payload.weekStart, payload.weekEnd);
  if (weeks.error) return weeks.error;
  const checked = normalizeSlots(payload.slots);
  if (checked.error) return checked.error;
  if (course.status === "in_progress") {
    for (const slot of checked.slots) {
      const conflict = findScheduleConflict(
        courses,
        { id: course.id, weekStart: weeks.weekStart, weekEnd: weeks.weekEnd },
        [slot]
      );
      if (conflict) return `与《${conflict.name}》上课时间冲突`;
    }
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
