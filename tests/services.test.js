import { describe, it, expect } from "vitest";
import { INITIAL_COURSES, STATUS_META } from "@/data/courses";
import {
  getCourse,
  getFilteredTableCourses,
  getGraphCourses,
  setCourseStatus,
  findScheduleConflict,
  dropCourse,
  buildPlanModel,
  getPlanSummary
} from "@/services/courses";
import { addTask, getTaskSummary } from "@/services/tasks";
import { datePeriod, diffDays, localDateString, formatCredits, clone } from "@/services/utils";

const ALL_FILTERS = {
  reqMajor: true,
  reqGeneral: true,
  elecMajor: true,
  elecGeneral: true,
  other: true,
  onlyMastered: false
};

const fresh = () => clone(INITIAL_COURSES);
const byId = (courses, id) => getCourse(courses, id);

describe("课程库数据", () => {
  it("包含 30 门课程且课程 ID 唯一、先修课程存在、状态合法", () => {
    expect(INITIAL_COURSES).toHaveLength(30);
    expect(new Set(INITIAL_COURSES.map((c) => c.id)).size).toBe(30);
    expect(
      INITIAL_COURSES.every((c) => c.prereqs.every((p) => INITIAL_COURSES.some((x) => x.id === p)))
    ).toBe(true);
    expect(INITIAL_COURSES.every((c) => Object.hasOwn(STATUS_META, c.status))).toBe(true);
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

describe("课程检索", () => {
  it("支持名称搜索、筛选与排序", () => {
    const courses = fresh();
    const found = getFilteredTableCourses(courses, {
      query: "数据结构",
      filters: ALL_FILTERS,
      tableMajor: "全部专业",
      sortBy: "code"
    });
    expect(found).toHaveLength(1);
    expect(found[0].id).toBe("SE202");

    const mastered = getFilteredTableCourses(courses, {
      query: "",
      filters: { ...ALL_FILTERS, onlyMastered: true },
      tableMajor: "全部专业",
      sortBy: "code"
    });
    expect(mastered.every((c) => c.status === "mastered")).toBe(true);

    const sorted = getFilteredTableCourses(courses, {
      query: "",
      filters: ALL_FILTERS,
      tableMajor: "软件工程",
      sortBy: "semester"
    });
    const semesters = sorted.map((c) => c.semester);
    expect([...semesters].sort((a, b) => a - b)).toEqual(semesters);
  });

  it("图谱按专业与体育开关过滤", () => {
    const courses = fresh();
    const list = getGraphCourses(courses, { major: "软件工程", showPE: false });
    expect(list.every((c) => c.majors.includes("软件工程") && !c.isPE)).toBe(true);
    expect(getGraphCourses(courses, { major: "软件工程", showPE: true }).some((c) => c.isPE)).toBe(true);
    expect(list.some((c) => c.id === "UPEC1230")).toBe(false);
  });
});

describe("修读状态与先修解锁", () => {
  it("先修未满足时拒绝标记为已掌握", () => {
    const courses = fresh();
    const target = byId(courses, "SE303");
    expect(setCourseStatus(courses, "软件工程", target, "mastered")).not.toBe("");
    expect(target.status).toBe("locked");
  });

  it("概率论重修通过后机器学习解锁，再解锁深度学习", () => {
    const courses = fresh();
    expect(setCourseStatus(courses, "软件工程", byId(courses, "MA201"), "mastered")).toBe("");
    expect(byId(courses, "MA201").score).toBeGreaterThanOrEqual(60);
    expect(byId(courses, "SE303").status).toBe("available");
    expect(setCourseStatus(courses, "软件工程", byId(courses, "SE303"), "mastered")).toBe("");
    expect(byId(courses, "SE401").status).toBe("available");
  });

  it("选课时间冲突检测与拒绝", () => {
    const courses = fresh();
    expect(
      findScheduleConflict(courses, "软件工程", byId(courses, "EK101"), [{ day: 3, start: 7, span: 2 }]).id
    ).toBe("SE201");
    expect(
      findScheduleConflict(courses, "软件工程", byId(courses, "EK101"), [{ day: 1, start: 1, span: 2 }])
    ).toBeUndefined();

    const course = byId(courses, "EK101");
    course.schedule = [{ day: 3, start: 7, span: 2 }];
    expect(setCourseStatus(courses, "软件工程", course, "in_progress")).not.toBe("");
    expect(course.status).toBe("available");
  });

  it("退选重修课程后恢复挂科成绩", () => {
    const courses = fresh();
    const retake = byId(courses, "MA201");
    retake.schedule = [{ day: 6, start: 1, span: 2 }];
    expect(setCourseStatus(courses, "软件工程", retake, "in_progress")).toBe("");
    expect(dropCourse(courses, "软件工程", byId(courses, "MA201"))).toBe("");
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
  it("软件工程培养方案覆盖 8 个学期、8 个模块、65 门课程", () => {
    const model = buildPlanModel(fresh(), "软件工程");
    expect(model.official).toBe(true);
    expect(model.modules).toHaveLength(8);
    expect(model.semesterCount).toBe(8);
    expect(model.items).toHaveLength(65);
    expect(model.items.every((i) => i.semester >= 1 && i.semester <= 8)).toBe(true);
    expect(model.modules.map((m) => m.requiredCredits)).toEqual([18, 7, 2, 4, 12, 43, 18, 21]);
    expect([1, 2, 3, 4, 5, 6, 7, 8].every((s) => model.items.some((i) => i.semester === s))).toBe(true);
  });

  it("未列入公共英语选修、国际学分课程与通识选修模块", () => {
    const model = buildPlanModel(fresh(), "软件工程");
    expect(model.items.some((i) => /^(ENTD|INTL)/.test(i.code))).toBe(false);
    expect(model.modules.some((m) => /通识选修|外语/.test(m.name))).toBe(false);
    expect(model.items.some((i) => /体育|马拉松|运动训练/.test(i.name))).toBe(false);
  });

  it("学分统计与必修/选修标记正确", () => {
    const model = buildPlanModel(fresh(), "软件工程");
    expect(model.totals.requiredCredits).toBe(125);
    expect(model.totals.listedCredits).toBe(166.5);
    expect(model.totals.earnedCredits).toBe(46);
    expect(model.totals.inProgressCredits).toBe(21);
    expect(model.totals.failedCount).toBe(1);
    expect(model.items.filter((i) => i.required)).toHaveLength(36);
    expect(model.items.filter((i) => !i.required)).toHaveLength(29);
  });

  it("培养计划状态与课程库联动", () => {
    const courses = fresh();
    const model = buildPlanModel(courses, "软件工程");
    const ds = model.items.find((i) => i.code === "SOFTO168");
    expect(ds.courseId).toBe("SE202");
    expect(ds.status).toBe("in_progress");
    expect(ds.score).toBeNull();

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
    expect(getPlanSummary(fresh(), "软件工程").planCourses).toHaveLength(26);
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
        "哲学导论",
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
