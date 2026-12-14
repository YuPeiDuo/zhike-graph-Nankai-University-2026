import { describe, it, expect } from "vitest";
import {
  getCourse,
  getFollowUps,
  getFilteredTableCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  updateCourseSchedule,
  skipCourseWeek,
  restoreCourseWeek,
  normalizePrereqs,
  buildPlanModel,
  buildCurriculumGraph,
  sumPlanCredits,
  weeksOverlap
} from "@/services/courses";
import { computeCurriculumLayout } from "@/services/graphLayout";
import { addTask, getTaskSummary } from "@/services/tasks";
import { datePeriod, diffDays, localDateString, formatCredits, clone } from "@/services/utils";

const FILTERS = { reqMajor: true, reqGeneral: true, elecMajor: true, elecGeneral: true };

const BASE = {
  name: "数据结构",
  code: "SE201",
  credits: 4,
  categoryKey: "majorRequired",
  moduleKey: "majorRequired",
  semester: 3,
  status: "mastered",
  score: 90,
  teacher: "张老师",
  ta: "李助教",
  weekStart: 1,
  weekEnd: 16,
  slots: [{ day: 1, start: 1, span: 2 }],
  prereqs: []
};

function add(courses, overrides = {}) {
  return createCourse(courses, { ...BASE, ...overrides });
}

describe("课程创建与校验", () => {
  it("初始课程列表为空，添加课程成功后字段完整", () => {
    const courses = [];
    expect(courses).toHaveLength(0);
    const result = add(courses);
    expect(result.error).toBe("");
    expect(courses).toHaveLength(1);
    const course = result.course;
    expect(course.name).toBe("数据结构");
    expect(course.code).toBe("SE201");
    expect(course.credits).toBe(4);
    expect(course.categoryKey).toBe("majorRequired");
    expect(course.moduleKey).toBe("majorRequired");
    expect(course.semester).toBe(3);
    expect(course.status).toBe("mastered");
    expect(course.score).toBe(90);
    expect(course.teacher).toBe("张老师");
    expect(course.ta).toBe("李助教");
    expect(course.shortName).toBeTruthy();
    expect(course.skipWeeks).toEqual([]);
  });

  it("必填项、学分、学期、状态不合法时创建失败", () => {
    const courses = [];
    expect(add(courses, { name: " " }).error).toContain("课程名称");
    expect(add(courses, { code: "" }).error).toContain("课程代码");
    expect(add(courses, { credits: 0 }).error).toContain("学分");
    expect(add(courses, { categoryKey: "x" }).error).toContain("类别");
    expect(add(courses, { moduleKey: "x" }).error).toContain("类型");
    expect(add(courses, { semester: 9 }).error).toContain("学期");
    expect(add(courses, { status: "x" }).error).toContain("状态");
    expect(courses).toHaveLength(0);
  });

  it("重复课程代码不能创建", () => {
    const courses = [];
    add(courses);
    expect(add(courses, { name: "另一门课" }).error).toContain("已存在");
    expect(courses).toHaveLength(1);
  });

  it("已修课程必须填写成绩，未修/在修忽略成绩", () => {
    const courses = [];
    expect(add(courses, { status: "mastered", score: "" }).error).toContain("成绩");
    const pending = add(courses, { code: "C1", status: "pending", score: "" });
    expect(pending.error).toBe("");
    expect(pending.course.score).toBeNull();
    const failed = add(courses, { code: "C2", status: "failed", score: 50 });
    expect(failed.error).toBe("");
    expect(failed.course.score).toBe(50);
  });
});

describe("上课时间与周数", () => {
  it("在修课程必须指定上课时间，并校验时间冲突", () => {
    const courses = [];
    add(courses, { code: "A", status: "in_progress", slots: [] });
    expect(courses).toHaveLength(0);
    const first = add(courses, {
      code: "A",
      status: "in_progress",
      slots: [{ day: 1, start: 3, span: 2 }]
    });
    expect(first.error).toBe("");
    const conflict = add(courses, {
      code: "B",
      status: "in_progress",
      slots: [{ day: 1, start: 4, span: 2 }]
    });
    expect(conflict.error).toContain("时间冲突");
    expect(courses).toHaveLength(1);
  });

  it("同一课程的时间段不能互相重叠", () => {
    const courses = [];
    const result = add(courses, {
      code: "A",
      status: "in_progress",
      slots: [
        { day: 2, start: 1, span: 2 },
        { day: 2, start: 2, span: 2 }
      ]
    });
    expect(result.error).toContain("重叠");
  });

  it("周数范围不合法时失败，周数不相交不算冲突", () => {
    const courses = [];
    expect(add(courses, { code: "A", weekStart: 10, weekEnd: 5 }).error).toContain("起始周");
    expect(add(courses, { code: "A", weekStart: 0, weekEnd: 5 }).error).toContain("第 1 周");
    expect(
      add(courses, {
        code: "A",
        status: "in_progress",
        slots: [{ day: 3, start: 1, span: 2 }],
        weekStart: 17,
        weekEnd: 20
      }).error
    ).toBe("");
    expect(
      add(courses, {
        code: "B",
        status: "in_progress",
        slots: [{ day: 3, start: 1, span: 2 }],
        weekStart: 1,
        weekEnd: 16
      }).error
    ).toBe("");
    expect(weeksOverlap(courses[0], courses[1])).toBe(false);
  });

  it("修改上课时间会对所有周生效并校验冲突", () => {
    const courses = [];
    const a = add(courses, {
      code: "A",
      status: "in_progress",
      slots: [{ day: 1, start: 1, span: 2 }]
    }).course;
    const b = add(courses, {
      code: "B",
      status: "in_progress",
      slots: [{ day: 2, start: 1, span: 2 }]
    }).course;
    expect(
      updateCourseSchedule(courses, b, {
        weekStart: 1,
        weekEnd: 16,
        slots: [{ day: 3, start: 5, span: 2 }]
      })
    ).toBe("");
    expect(b.schedule).toEqual([{ day: 3, start: 5, span: 2 }]);
    expect(
      updateCourseSchedule(courses, b, {
        weekStart: 1,
        weekEnd: 16,
        slots: [{ day: 1, start: 1, span: 2 }]
      })
    ).toContain("时间冲突");
    expect(b.schedule).toEqual([{ day: 3, start: 5, span: 2 }]);
    expect(a.schedule).toEqual([{ day: 1, start: 1, span: 2 }]);
  });

  it("按周移除与恢复", () => {
    const courses = [];
    const course = add(courses, {
      code: "A",
      status: "in_progress",
      slots: [{ day: 1, start: 1, span: 2 }]
    }).course;
    expect(skipCourseWeek(course, 5)).toBe("");
    expect(course.skipWeeks).toEqual([5]);
    expect(skipCourseWeek(course, 5)).toBe("");
    expect(course.skipWeeks).toEqual([5]);
    expect(restoreCourseWeek(course, 5)).toBe("");
    expect(course.skipWeeks).toEqual([]);
  });
});

describe("先修关系", () => {
  it("支持多门先修课程，拒绝重复、自身与不存在的课程", () => {
    const courses = [];
    const a = add(courses, { code: "A", score: 90 }).course;
    const b = add(courses, { code: "B" }).course;

    expect(normalizePrereqs(courses, null, [a.id, a.id]).error).toContain("重复");
    expect(normalizePrereqs(courses, null, ["missing"]).error).toContain("不存在");
    expect(normalizePrereqs(courses, a.id, [a.id]).error).toContain("自身");
    expect(normalizePrereqs(courses, null, [a.id, b.id]).error).toBe("");
  });

  it("先修关系最多 9 个", () => {
    const courses = [];
    const ids = [];
    for (let i = 0; i < 10; i += 1) {
      ids.push(add(courses, { code: `C${i}`, status: "pending", score: "" }).course.id);
    }
    const tooMany = normalizePrereqs(courses, null, ids.slice(0, 10));
    expect(tooMany.error).toContain("9");
    expect(normalizePrereqs(courses, null, ids.slice(0, 9)).error).toBe("");
  });

  it("先修关系不能形成循环", () => {
    const courses = [];
    const a = add(courses, { code: "A" }).course;
    const b = add(courses, { code: "B" }).course;
    expect(
      updateCourse(courses, b, {
        ...BASE,
        code: "B",
        name: "B",
        status: "pending",
        score: "",
        prereqs: [a.id]
      })
    ).toBe("");
    const message = updateCourse(courses, a, {
      ...BASE,
      code: "A",
      name: "A",
      status: "pending",
      score: "",
      prereqs: [b.id]
    });
    expect(message).toContain("环");
    expect(a.prereqs).toEqual([]);
  });

  it("删除课程会清理其他课程的先修引用", () => {
    const courses = [];
    const a = add(courses, { code: "A" }).course;
    const b = add(courses, { code: "B", prereqs: [a.id] }).course;
    expect(getFollowUps(courses, a.id)).toHaveLength(1);
    expect(deleteCourse(courses, a.id)).toBe("");
    expect(courses).toHaveLength(1);
    expect(b.prereqs).toEqual([]);
    expect(getCourse(courses, a.id)).toBeNull();
  });
});

describe("修改与筛选课程", () => {
  it("编辑课程可以修改状态、成绩与先修，并校验冲突", () => {
    const courses = [];
    const a = add(courses, {
      code: "A",
      status: "in_progress",
      slots: [{ day: 1, start: 1, span: 2 }]
    }).course;
    add(courses, { code: "B", status: "in_progress", slots: [{ day: 2, start: 1, span: 2 }] });
    const message = updateCourse(courses, a, {
      ...BASE,
      code: "A",
      name: "A",
      status: "in_progress",
      slots: [{ day: 2, start: 1, span: 2 }],
      score: 80
    });
    expect(message).toContain("时间冲突");
    expect(
      updateCourse(courses, a, {
        ...BASE,
        code: "A",
        name: "A",
        status: "mastered",
        score: 88
      })
    ).toBe("");
    expect(a.status).toBe("mastered");
    expect(a.score).toBe(88);
  });

  it("搜索、类别筛选与排序", () => {
    const courses = [];
    add(courses, { code: "SE301", name: "操作系统", categoryKey: "majorRequired", teacher: "王老师" });
    add(courses, {
      code: "GE101",
      name: "大学英语",
      categoryKey: "generalRequired",
      moduleKey: "humanities",
      teacher: "李老师"
    });
    add(courses, {
      code: "SE401",
      name: "算法导论",
      categoryKey: "majorElective",
      moduleKey: "majorElective",
      semester: 4
    });

    expect(
      getFilteredTableCourses(courses, { query: "王老师", filters: FILTERS, sortBy: "code" })
    ).toHaveLength(1);
    expect(
      getFilteredTableCourses(courses, {
        query: "",
        filters: { ...FILTERS, reqGeneral: false },
        sortBy: "code"
      }).map((course) => course.code)
    ).toEqual(["SE301", "SE401"]);
    expect(
      getFilteredTableCourses(courses, { query: "", filters: FILTERS, sortBy: "semester" })
    ).toHaveLength(3);
  });
});

describe("培养计划（初始为空）", () => {
  it("没有课程时所有统计为 0，7 个课程类型均为空", () => {
    const model = buildPlanModel([], "软件工程");
    expect(model.items).toHaveLength(0);
    expect(model.semesterCount).toBe(8);
    expect(model.modules).toHaveLength(7);
    expect(model.modules.every((module) => module.courses.length === 0)).toBe(true);
    expect(model.totals.requiredCredits).toBe(0);
    expect(model.totals.earnedCredits).toBe(0);
    expect(model.totals.inProgressCredits).toBe(0);
    expect(model.totals.failedCount).toBe(0);
    expect(model.avgScore).toBe("0");
    expect(model.pct).toBe(0);
  });

  it("添加课程后按学期与课程类型统计学分、均分", () => {
    const courses = [];
    add(courses, { code: "A", credits: 4, status: "mastered", score: 90 });
    add(courses, {
      code: "B",
      credits: 2,
      status: "mastered",
      score: 80,
      categoryKey: "generalRequired",
      moduleKey: "belief"
    });
    add(courses, {
      code: "C",
      credits: 3,
      status: "in_progress",
      slots: [{ day: 5, start: 1, span: 2 }],
      score: ""
    });
    const model = buildPlanModel(courses, "软件工程");
    expect(model.totals.requiredCredits).toBe(9);
    expect(model.totals.earnedCredits).toBe(6);
    expect(model.totals.inProgressCredits).toBe(3);
    expect(model.avgScore).toBe("85.0");
    expect(model.pct).toBe(67);
    expect(sumPlanCredits(model.items)).toBe(9);
    const majorModule = model.modules.find((module) => module.id === "majorRequired");
    expect(majorModule.requiredCredits).toBe(7);
    expect(model.items.find((item) => item.code === "A").semester).toBe(3);
  });
});

describe("课程图谱", () => {
  it("按学期分列，节点顺序为添加顺序，先修关系生成边", () => {
    const courses = [];
    const a = add(courses, { code: "A", semester: 1 }).course;
    add(courses, { code: "B", semester: 1, prereqs: [a.id] }).course;
    add(courses, { code: "C", semester: 2 });
    const graph = buildCurriculumGraph(courses);
    expect(graph.items).toHaveLength(3);
    expect(graph.edges).toEqual([{ from: a.id, to: graph.items[1].id }]);
    const layout = computeCurriculumLayout(graph);
    expect(layout.colX).toHaveLength(8);
    expect(layout.positions[a.id].column).toBe(0);
    expect(layout.positions[graph.items[1].id].y).toBeGreaterThan(layout.positions[a.id].y);
    expect(layout.positions[graph.items[2].id].column).toBe(1);
  });

  it("空课程列表也能生成空图谱布局", () => {
    const graph = buildCurriculumGraph([]);
    expect(graph.items).toHaveLength(0);
    expect(graph.edges).toHaveLength(0);
    const layout = computeCurriculumLayout(graph);
    expect(layout.height).toBeGreaterThan(0);
  });
});

describe("任务提醒（关联已有课程）", () => {
  it("没有课程时不能创建任务；创建课程后可以选择已有课程", () => {
    const courses = [];
    const tasks = [];
    const base = {
      courseId: "",
      title: "作业",
      dueDate: localDateString(),
      priority: "high",
      note: ""
    };
    expect(addTask(tasks, courses, base)).not.toBe("");
    const course = add(courses, { code: "A" }).course;
    expect(tasks).toHaveLength(0);
    expect(addTask(tasks, courses, { ...base, courseId: course.id })).toBe("");
    expect(tasks).toHaveLength(1);
    expect(getTaskSummary(tasks, { courseFilter: "all", filter: "all" }).filtered).toHaveLength(1);
    expect(getTaskSummary(tasks, { courseFilter: course.id, filter: "all" }).filtered).toHaveLength(1);
  });

  it("拒绝无效日期与优先级", () => {
    const courses = [];
    const course = add(courses, { code: "A" }).course;
    const tasks = [];
    expect(
      addTask(tasks, courses, {
        courseId: course.id,
        title: "x",
        dueDate: "2026-02-30",
        priority: "high",
        note: ""
      })
    ).not.toBe("");
    expect(
      addTask(tasks, courses, {
        courseId: course.id,
        title: "x",
        dueDate: localDateString(),
        priority: "urgent",
        note: ""
      })
    ).not.toBe("");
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

  it("克隆数据互不影响", () => {
    const source = [{ id: "a" }];
    const copy = clone(source);
    copy[0].id = "b";
    expect(source[0].id).toBe("a");
  });
});
