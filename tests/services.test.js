import { describe, it, expect } from "vitest";
import { INITIAL_COURSES, STATUS_META } from "@/data/courses";
import {
  getCourse,
  getFilteredTableCourses,
  setCourseStatus,
  findScheduleConflict,
  dropCourse,
  buildPlanModel,
  buildCurriculumGraph,
  getPlanSummary,
  addCustomCourse,
  removeCustomCourse,
  updateCourseSchedule,
  skipCourseWeek,
  restoreCourseWeek
} from "@/services/courses";
import { computeCurriculumLayout } from "@/services/graphLayout";
import { addTask, getTaskSummary } from "@/services/tasks";
import { datePeriod, diffDays, localDateString, formatCredits, clone } from "@/services/utils";

const ALL_FILTERS = { reqMajor: true, reqGeneral: true, elecMajor: true, elecGeneral: true };

const fresh = () => clone(INITIAL_COURSES);
const byId = (courses, id) => getCourse(courses, id);

describe("课程库数据", () => {
  it("包含 22 门课程且课程 ID 唯一、先修课程存在、状态合法", () => {
    expect(INITIAL_COURSES).toHaveLength(22);
    expect(new Set(INITIAL_COURSES.map((c) => c.id)).size).toBe(22);
    expect(
      INITIAL_COURSES.every((c) => c.prereqs.every((p) => INITIAL_COURSES.some((x) => x.id === p)))
    ).toBe(true);
    expect(INITIAL_COURSES.every((c) => Object.hasOwn(STATUS_META, c.status))).toBe(true);
    expect(INITIAL_COURSES.some((c) => c.isPE)).toBe(false);
  });

  it("先修关系不存在环", () => {
    const courses = INITIAL_COURSES;
    const visiting = new Set();
    const done = new Set();
    const visit = (course) => {
      if (visiting.has(course.id)) return false;
      if (done.has(course.id)) return true;
      visiting.add(course.id);
      for (const id of course.prereqs) if (!visit(byId(courses, id))) return false;
      visiting.delete(course.id);
      done.add(course.id);
      return true;
    };
    expect(courses.every(visit)).toBe(true);
  });
});

describe("课程检索（常规视图）", () => {
  it("支持名称搜索与排序", () => {
    const courses = fresh();
    const found = getFilteredTableCourses(courses, {
      query: "数据结构",
      filters: ALL_FILTERS,
      sortBy: "code"
    });
    expect(found).toHaveLength(1);
    expect(found[0].id).toBe("SE202");

    const sorted = getFilteredTableCourses(courses, {
      query: "",
      filters: ALL_FILTERS,
      sortBy: "semester"
    });
    const semesters = sorted.map((c) => c.semester);
    expect([...semesters].sort((a, b) => a - b)).toEqual(semesters);
  });

  it("展示专业必修、通识必修、专业选修、通识选修四类课程", () => {
    const courses = fresh();
    const list = getFilteredTableCourses(courses, { query: "", filters: ALL_FILTERS, sortBy: "code" });
    expect(list.every((c) => c.category !== "other")).toBe(true);
    expect(list).toHaveLength(22);
    expect(new Set(list.map((c) => `${c.category}-${c.subCategory}`))).toEqual(
      new Set(["required-major", "required-general", "elective-major", "elective-general"])
    );
  });

  it("四个筛选开关分别控制对应类别", () => {
    const courses = fresh();
    const onlyMajorRequired = getFilteredTableCourses(courses, {
      query: "",
      filters: { reqMajor: true, reqGeneral: false, elecMajor: false, elecGeneral: false },
      sortBy: "code"
    });
    expect(onlyMajorRequired.every((c) => c.category === "required" && c.subCategory === "major")).toBe(true);
    expect(onlyMajorRequired.length).toBeGreaterThan(0);

    const onlyGeneralElective = getFilteredTableCourses(courses, {
      query: "",
      filters: { reqMajor: false, reqGeneral: false, elecMajor: false, elecGeneral: true },
      sortBy: "code"
    });
    expect(onlyGeneralElective).toHaveLength(1);

    const noCourses = getFilteredTableCourses(courses, {
      query: "",
      filters: { reqMajor: false, reqGeneral: false, elecMajor: false, elecGeneral: false },
      sortBy: "code"
    });
    expect(noCourses).toHaveLength(0);
  });
});

describe("自定义课程", () => {
  it("时间冲突时创建失败", () => {
    const courses = fresh();
    const result = addCustomCourse(courses, "软件工程", {
      name: "学术英语写作",
      categoryKey: "generalElective",
      status: "in_progress",
      credits: 2,
      day: 3,
      start: 7,
      span: 2
    });
    expect(result.error).toContain("时间冲突");
    expect(courses).toHaveLength(22);
  });

  it("创建成功后出现在常规视图与课表，但不进培养计划与图谱", () => {
    const courses = fresh();
    const result = addCustomCourse(courses, "软件工程", {
      name: "学术英语写作",
      categoryKey: "generalElective",
      status: "in_progress",
      credits: 2,
      day: 1,
      start: 1,
      span: 2
    });
    expect(result.error).toBe("");
    const course = result.course;
    expect(course.custom).toBe(true);
    expect(course.schedule).toEqual([{ day: 1, start: 1, span: 2 }]);

    const list = getFilteredTableCourses(courses, { query: "", filters: ALL_FILTERS, sortBy: "code" });
    expect(list.some((c) => c.id === course.id)).toBe(true);

    const hidden = getFilteredTableCourses(courses, {
      query: "",
      filters: { ...ALL_FILTERS, elecGeneral: false },
      sortBy: "code"
    });
    expect(hidden.some((c) => c.id === course.id)).toBe(false);

    expect(buildPlanModel(courses, "软件工程").items.some((i) => i.name === "学术英语写作")).toBe(false);
    expect(buildCurriculumGraph(courses, "软件工程").items.some((i) => i.name === "学术英语写作")).toBe(
      false
    );

    expect(removeCustomCourse(courses, course.id)).toBe("");
    expect(courses).toHaveLength(22);
  });

  it("支持多个上课时间段和周数范围", () => {
    const courses = fresh();
    const result = addCustomCourse(courses, "软件工程", {
      name: "多时段课程",
      categoryKey: "majorElective",
      status: "in_progress",
      credits: 2,
      slots: [
        { day: 2, start: 5, span: 2 },
        { day: 4, start: 7, span: 2 }
      ],
      weekStart: 2,
      weekEnd: 12
    });
    expect(result.error).toBe("");
    expect(result.course.schedule).toEqual([
      { day: 2, start: 5, span: 2 },
      { day: 4, start: 7, span: 2 }
    ]);
    expect(result.course.weekStart).toBe(2);
    expect(result.course.weekEnd).toBe(12);
    expect(result.course.skipWeeks).toEqual([]);
  });

  it("同一课程的时间段互相重叠时创建失败", () => {
    const courses = fresh();
    const result = addCustomCourse(courses, "软件工程", {
      name: "重叠课程",
      categoryKey: "majorElective",
      status: "in_progress",
      credits: 2,
      slots: [
        { day: 1, start: 1, span: 2 },
        { day: 1, start: 2, span: 2 }
      ]
    });
    expect(result.error).toContain("重叠");
    expect(courses).toHaveLength(22);
  });

  it("周数范围不合法时创建失败", () => {
    const courses = fresh();
    const base = {
      name: "周数测试",
      categoryKey: "majorElective",
      status: "pending",
      credits: 1
    };
    expect(addCustomCourse(courses, "软件工程", { ...base, weekStart: 10, weekEnd: 5 }).error).toContain(
      "起始周"
    );
    expect(addCustomCourse(courses, "软件工程", { ...base, weekStart: 0, weekEnd: 8 }).error).toContain(
      "第 1 周"
    );
    expect(courses).toHaveLength(22);
  });

  it("周数没有交集时同一时间不算冲突", () => {
    const courses = fresh();
    const result = addCustomCourse(courses, "软件工程", {
      name: "后期课程",
      categoryKey: "majorElective",
      status: "in_progress",
      credits: 2,
      slots: [{ day: 3, start: 7, span: 2 }],
      weekStart: 17,
      weekEnd: 20
    });
    expect(result.error).toBe("");
    expect(result.course.weekStart).toBe(17);
  });

  it("未修状态的自定义课程也可以创建", () => {
    const courses = fresh();
    const result = addCustomCourse(courses, "软件工程", {
      name: "新生导论",
      categoryKey: "majorElective",
      status: "pending",
      credits: 1
    });
    expect(result.error).toBe("");
    expect(result.course.status).toBe("pending");
    expect(result.course.schedule).toEqual([]);
  });
});

describe("课表时间管理", () => {
  it("更改上课时间对所有周生效，并校验时间冲突", () => {
    const courses = fresh();
    const course = byId(courses, "SE202");
    expect(
      updateCourseSchedule(courses, "软件工程", course, {
        slots: [{ day: 1, start: 1, span: 2 }],
        weekStart: 1,
        weekEnd: 16
      })
    ).toBe("");
    expect(course.schedule).toEqual([{ day: 1, start: 1, span: 2 }]);

    const message = updateCourseSchedule(courses, "软件工程", course, {
      slots: [{ day: 3, start: 7, span: 2 }],
      weekStart: 1,
      weekEnd: 16
    });
    expect(message).toContain("时间冲突");
    expect(course.schedule).toEqual([{ day: 1, start: 1, span: 2 }]);
  });

  it("在本周移除只影响该周，且可以恢复", () => {
    const courses = fresh();
    const course = byId(courses, "SE202");
    expect(skipCourseWeek(course, 5)).toBe("");
    expect(course.skipWeeks).toEqual([5]);
    expect(skipCourseWeek(course, 5)).toBe("");
    expect(course.skipWeeks).toEqual([5]);
    expect(restoreCourseWeek(course, 5)).toBe("");
    expect(course.skipWeeks).toEqual([]);
  });
});

describe("课程知识图谱（按学期）", () => {
  it("按培养计划生成 56 个节点，覆盖 8 个学期", () => {
    const graph = buildCurriculumGraph(fresh(), "软件工程");
    expect(graph.items).toHaveLength(56);
    expect(graph.semesters).toBe(8);
    const semesters = new Set(graph.items.map((i) => i.semester));
    for (let sem = 1; sem <= 8; sem++) expect(semesters.has(sem)).toBe(true);
  });

  it("通识与思政课程单独成路径且不参与先修连边", () => {
    const graph = buildCurriculumGraph(fresh(), "软件工程");
    const general = graph.items.filter((i) => i.path === "general");
    expect(general).toHaveLength(11);
    expect(general.every((i) => i.credits > 0)).toBe(true);
    const generalIds = new Set(general.map((i) => i.id));
    expect(graph.edges.some((e) => generalIds.has(e.from) || generalIds.has(e.to))).toBe(false);
  });

  it("按真实先修关系连边", () => {
    const graph = buildCurriculumGraph(fresh(), "软件工程");
    const hasEdge = (fromCode, toCode) => graph.edges.some((e) => e.from === fromCode && e.to === toCode);
    expect(hasEdge("SOFTO168", "SOFTO171")).toBe(true); // 数据结构 → 操作系统
    expect(hasEdge("SOFTO168", "SOFTO161")).toBe(true); // 数据结构 → 算法导论
    expect(hasEdge("AMTD0033", "SOFTO006")).toBe(true); // 高数 I → 离散数学
    expect(hasEdge("SOFTO218", "SOFTO182")).toBe(true); // 概率论 → 机器学习导论
    expect(hasEdge("SOFTO022", "SOFTO007")).toBe(true); // 软件工程 → 软件体系结构
    expect(hasEdge("SOFTO050", "SOFTO050")).toBe(false);
    expect(graph.edges.length).toBe(54);
  });

  it("布局为 8 列，通识路径位于主区域下方", () => {
    const graph = buildCurriculumGraph(fresh(), "软件工程");
    const layout = computeCurriculumLayout(graph);
    expect(layout.colX).toHaveLength(8);
    expect(Object.keys(layout.positions)).toHaveLength(56);
    const mainBottom = Math.max(
      ...graph.items.filter((i) => i.path === "major").map((i) => layout.positions[i.id].y)
    );
    const generalTop = Math.min(
      ...graph.items.filter((i) => i.path === "general").map((i) => layout.positions[i.id].y)
    );
    expect(generalTop).toBeGreaterThan(mainBottom);
    expect(layout.height).toBeGreaterThan(generalTop);
    const general = graph.items.find((i) => i.path === "general");
    expect(layout.positions[general.id]).toBeTruthy();
  });
});

describe("修读状态与先修解锁", () => {
  it("先修未满足时拒绝标记为已掌握", () => {
    const courses = fresh();
    const target = byId(courses, "SE303");
    expect(setCourseStatus(courses, "软件工程", target, "mastered")).not.toBe("");
    expect(target.status).toBe("locked");
  });

  it("概率论重修通过后机器学习解锁", () => {
    const courses = fresh();
    expect(setCourseStatus(courses, "软件工程", byId(courses, "MA201"), "mastered")).toBe("");
    expect(byId(courses, "MA201").score).toBeGreaterThanOrEqual(60);
    expect(byId(courses, "SE303").status).toBe("available");
  });

  it("选课时间冲突检测与拒绝", () => {
    const courses = fresh();
    expect(
      findScheduleConflict(courses, "软件工程", byId(courses, "MA201"), [{ day: 3, start: 7, span: 2 }]).id
    ).toBe("SE201");
    expect(
      findScheduleConflict(courses, "软件工程", byId(courses, "MA201"), [{ day: 1, start: 1, span: 2 }])
    ).toBeUndefined();

    const course = byId(courses, "MA201");
    course.schedule = [{ day: 3, start: 7, span: 2 }];
    expect(setCourseStatus(courses, "软件工程", course, "in_progress")).not.toBe("");
    expect(course.status).toBe("failed");
  });

  it("退选重修课程后恢复挂科成绩", () => {
    const courses = fresh();
    const retake = byId(courses, "MA201");
    retake.schedule = [{ day: 6, start: 1, span: 2 }];
    expect(setCourseStatus(courses, "软件工程", retake, "in_progress")).toBe("");
    expect(dropCourse(courses, "软件工程", retake)).toBe("");
    expect(byId(courses, "MA201").status).toBe("failed");
    expect(byId(courses, "MA201").score).toBe(54);
  });

  it("先修未满足的课程不能加入课表", () => {
    const courses = fresh();
    expect(setCourseStatus(courses, "软件工程", byId(courses, "SE205"), "in_progress")).not.toBe("");
    expect(byId(courses, "SE205").status).toBe("locked");
  });
});

describe("培养计划", () => {
  it("软件工程培养方案覆盖 8 个学期、7 个模块、57 门课程", () => {
    const model = buildPlanModel(fresh(), "软件工程");
    expect(model.official).toBe(true);
    expect(model.modules).toHaveLength(7);
    expect(model.semesterCount).toBe(8);
    expect(model.items).toHaveLength(56);
    expect(model.items.every((i) => i.semester >= 1 && i.semester <= 8)).toBe(true);
    expect(model.modules.map((m) => m.requiredCredits)).toEqual([14, 7, 2, 12, 43, 18, 21]);
  });

  it("已按需求移除体育、公共英语、国际学分、通识选修与指定课程", () => {
    const model = buildPlanModel(fresh(), "软件工程");
    const names = model.items.map((i) => i.name);
    [
      "公能实践",
      "形势与政策",
      "艺术审美与文化思辨",
      "经济学原理",
      "史学通论",
      "四史专题",
      "法学概论",
      "哲学导论"
    ].forEach((name) => expect(names).not.toContain(name));
    expect(model.items.some((i) => /体育|马拉松|运动训练/.test(i.name))).toBe(false);
    expect(model.items.some((i) => /^(ENTD|INTL)/.test(i.code))).toBe(false);
    expect(model.modules.some((m) => /通识选修|外语/.test(m.name))).toBe(false);
  });

  it("学分统计与必修/选修标记正确", () => {
    const model = buildPlanModel(fresh(), "软件工程");
    expect(model.totals.requiredCredits).toBe(117);
    expect(model.totals.listedCredits).toBe(148.5);
    expect(model.totals.earnedCredits).toBe(46);
    expect(model.totals.inProgressCredits).toBe(19);
    expect(model.totals.failedCount).toBe(1);
    expect(model.items.filter((i) => i.required)).toHaveLength(33);
    expect(model.items.filter((i) => !i.required)).toHaveLength(23);
  });

  it("培养计划课程可以单独修改状态", () => {
    const base = buildPlanModel(fresh(), "软件工程");
    expect(base.items.find((i) => i.code === "SOFTO050").status).toBe("pending");
    const model = buildPlanModel(fresh(), "软件工程", { SOFTO050: "in_progress" });
    expect(model.items.find((i) => i.code === "SOFTO050").status).toBe("in_progress");
    expect(model.totals.inProgressCredits).toBe(25);
  });

  it("培养计划状态与课程库联动", () => {
    const courses = fresh();
    const model = buildPlanModel(courses, "软件工程");
    const ds = model.items.find((i) => i.code === "SOFTO168");
    expect(ds.courseId).toBe("SE202");
    expect(ds.status).toBe("in_progress");

    const history = model.items.find((i) => i.code === "IPTD0013");
    expect(history.courseId).toBe("GE102");
    expect(history.status).toBe("in_progress");

    setCourseStatus(courses, "软件工程", byId(courses, "GE102"), "available");
    const updated = buildPlanModel(courses, "软件工程").items.find((i) => i.code === "IPTD0013");
    expect(updated.status).toBe("pending");
  });

  it("其他专业回退到课程库中的培养计划课程", () => {
    const model = buildPlanModel(fresh(), "人工智能");
    expect(model.official).toBe(false);
    expect(model.items.length).toBeGreaterThan(0);
    expect(model.items.every((i) => i.courseId)).toBe(true);
    expect(getPlanSummary(fresh(), "软件工程").planCourses).toHaveLength(21);
  });

  it("培养计划在修课程与本学期课表一致", () => {
    const model = buildPlanModel(fresh(), "软件工程");
    const names = model.items
      .filter((i) => i.status === "in_progress")
      .map((i) => i.name)
      .sort();
    expect(names).toEqual(
      [
        "中国近现代史纲要",
        "人工智能导论",
        "前端开发实训",
        "数据结构",
        "离散数学",
        "Python语言程序设计",
        "高级语言编程实训2"
      ].sort()
    );
  });
});

describe("任务提醒", () => {
  it("拒绝空白内容、无效日期、无效课程与优先级", () => {
    const courses = fresh();
    const tasks = [];
    expect(
      addTask(tasks, courses, {
        courseId: "SE202",
        title: " ",
        dueDate: "2026-12-10",
        priority: "high",
        note: ""
      })
    ).not.toBe("");
    expect(
      addTask(tasks, courses, {
        courseId: "SE202",
        title: "test",
        dueDate: "2026-02-30",
        priority: "high",
        note: ""
      })
    ).not.toBe("");
    expect(
      addTask(tasks, courses, {
        courseId: "unknown",
        title: "test",
        dueDate: "2026-12-10",
        priority: "high",
        note: ""
      })
    ).not.toBe("");
    expect(
      addTask(tasks, courses, {
        courseId: "SE202",
        title: "test",
        dueDate: "2026-12-10",
        priority: "urgent",
        note: ""
      })
    ).not.toBe("");
    expect(tasks).toHaveLength(0);
  });

  it("新增任务后可筛选并统计本周/本月待办", () => {
    const courses = fresh();
    const tasks = [];
    const today = localDateString();
    expect(
      addTask(tasks, courses, {
        courseId: "SE202",
        title: " test ",
        dueDate: today,
        priority: "high",
        note: " "
      })
    ).toBe("");
    expect(tasks[0].title).toBe("test");
    expect(tasks[0].note).toBe("");
    const summary = getTaskSummary(tasks, { courseFilter: "all", filter: "all" });
    expect(summary.filtered).toHaveLength(1);
    expect(summary.weekCount).toBe(1);
    expect(summary.monthCount).toBe(1);
    tasks[0].done = true;
    expect(getTaskSummary(tasks, { courseFilter: "all", filter: "done" }).filtered).toHaveLength(1);
  });
});

describe("日期与格式化工具", () => {
  it("自然周与自然月边界", () => {
    const now = new Date(2026, 11, 10);
    expect(datePeriod("2026-12-07", "week", now)).toBe(true);
    expect(datePeriod("2026-12-13", "week", now)).toBe(true);
    expect(datePeriod("2026-12-06", "week", now)).toBe(false);
    expect(datePeriod("2026-12-14", "week", now)).toBe(false);
    expect(datePeriod("2026-12-31", "month", now)).toBe(true);
    expect(datePeriod("2027-01-01", "month", now)).toBe(false);
  });

  it("日期差与学分格式化", () => {
    expect(diffDays(localDateString())).toBe(0);
    expect(formatCredits(2.5)).toBe("2.5");
    expect(formatCredits(4)).toBe("4");
    expect(formatCredits(3.0)).toBe("3");
  });
});
