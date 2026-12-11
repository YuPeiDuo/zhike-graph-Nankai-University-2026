// 智课图谱 · 课程库初始数据（课程、学习备注、任务、状态元信息）
// 由原 demo 数据迁移为 ES Module。

// 普通脚本：由 index.html 按依赖顺序加载；无需 HTTP 服务。
// 智课图谱 · js/data/courses.js


export const INITIAL_COURSES = [
  {
    id: "SE101", code: "SE101", name: "高级语言程序设计(C++)", shortName: "C++",
    college: "软件学院", teacher: "陈志强", credits: 4, semester: 1,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "计算机科学与技术", "人工智能"],
    prereqs: [], status: "mastered", score: 92, layer: 0, row: 0,
    schedule: [], room: "软件楼 201",
    desc: "系统学习 C++ 语法、指针、内存管理与面向对象编程思想，是数据结构与系统类课程的核心基石。"
  },
  {
    id: "SE102", code: "SE102", name: "高级语言程序设计(Python)", shortName: "Python",
    college: "软件学院", teacher: "林晓芸", credits: 3, semester: 1,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: [], status: "mastered", score: 95, layer: 0, row: 1,
    schedule: [], room: "软件楼 305",
    desc: "掌握 Python 语言基础、常用标准库与数据处理能力，为机器学习和快速原型开发打下基础。"
  },
  {
    id: "MA101", code: "MA101", name: "高等数学（A类）I", shortName: "高等数学",
    college: "数学学院", teacher: "周明远", credits: 5, semester: 1,
    category: "required", subCategory: "general", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: [], status: "mastered", score: 86, layer: 0, row: 2,
    schedule: [], room: "理科楼 A102",
    desc: "微积分、极限、微分方程与多元函数分析，为概率论、离散数学和算法复杂度分析提供数学工具。"
  },
  {
    id: "MA102", code: "MA102", name: "线性代数", shortName: "线性代数",
    college: "数学学院", teacher: "赵启明", credits: 4, semester: 1,
    category: "required", subCategory: "general", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: [], status: "mastered", score: 89, layer: 0, row: 3,
    schedule: [], room: "理科楼 B204",
    desc: "矩阵运算、线性空间、特征值与特征向量，是图形学、机器学习和深度学习的必备数学基础。"
  },
  {
    id: "GE101", code: "GE101", name: "大学英语", shortName: "大学英语",
    college: "外国语学院", teacher: "王思琪", credits: 2, semester: 1,
    category: "required", subCategory: "general", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: [], status: "mastered", score: 88, layer: 0, row: 4,
    schedule: [], room: "外语楼 402",
    desc: "培养学术英语阅读、技术文档理解与口语表达能力。"
  },
  {
    id: "GE102", code: "GE102", name: "中国近现代史纲要", shortName: "近代史纲要",
    college: "马克思主义学院", teacher: "刘建国", credits: 2.5, semester: 3,
    category: "required", subCategory: "general", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: [], status: "in_progress", score: null, layer: 0, row: 5,
    schedule: [{ day: 3, start: 3, span: 2 }], room: "人文楼 108",
    desc: "通识必修课程，系统梳理中国近现代历史发展脉络与重要历史节点。"
  },
  {
    id: "SE103", code: "SE103", name: "高级语言程序设计(Java)", shortName: "Java",
    college: "软件学院", teacher: "张伟峰", credits: 3, semester: 2,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "计算机科学与技术"],
    prereqs: ["SE101"], status: "mastered", score: 90, layer: 1, row: 0,
    schedule: [], room: "软件楼 208",
    desc: "面向对象进阶、集合框架、异常处理与多线程编程，衔接企业级软件工程与 Web 开发。"
  },
  {
    id: "SE202", code: "SE202", name: "数据结构", shortName: "数据结构",
    college: "软件学院", teacher: "孙海涛", credits: 4, semester: 3,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: ["SE101", "SE102"], status: "mastered", score: 91, layer: 1, row: 1,
    schedule: [], room: "软件楼 104",
    desc: "线性表、栈队列、树、图、查找与排序算法，几乎所有核心专业课的直接先修基础。"
  },
  {
    id: "SE201", code: "SE201", name: "离散数学", shortName: "离散数学",
    college: "计算机学院", teacher: "胡文博", credits: 4, semester: 3,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: ["MA101"], status: "mastered", score: 85, layer: 1, row: 2,
    schedule: [], room: "信息楼 302",
    desc: "命题逻辑、谓词逻辑、集合关系、图论与代数系统，构建计算机理论思维与算法证明能力。"
  },
  {
    id: "MA201", code: "MA201", name: "概率论与数理统计", shortName: "概率论",
    college: "数学学院", teacher: "吴志远", credits: 4, semester: 2,
    category: "required", subCategory: "general", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: ["MA101", "MA102"], status: "failed", score: 54, layer: 1, row: 3,
    schedule: [], room: "理科楼 A205",
    desc: "随机变量、概率分布、大数定律与参数估计。当前成绩未通过，需尽快重修巩固以解锁机器学习。"
  },
  {
    id: "SE207", code: "SE207", name: "前端开发实训", shortName: "前端开发",
    college: "软件学院", teacher: "许嘉诚", credits: 2, semester: 3,
    category: "elective", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程"],
    prereqs: ["SE103", "SE202"], status: "in_progress", score: null, layer: 2, row: 0,
    schedule: [{ day: 2, start: 6, span: 2 }, { day: 5, start: 1, span: 2 }], room: "实验楼 406",
    desc: "HTML5、CSS3、现代 JavaScript、组件化开发与数据可视化实战。"
  },
  {
    id: "SE205", code: "SE205", name: "数据库系统原理", shortName: "数据库",
    college: "软件学院", teacher: "郑雅琴", credits: 4, semester: 4,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "计算机科学与技术"],
    prereqs: ["SE202"], status: "recommended", score: null, layer: 2, row: 1,
    schedule: [{ day: 4, start: 6, span: 2 }], room: "软件楼 310",
    desc: "关系代数、SQL 查询优化、事务并发控制与索引存储结构。先修条件已满足，强烈推荐下学期优先修读。"
  },
  {
    id: "SE203", code: "SE203", name: "操作系统", shortName: "操作系统",
    college: "计算机学院", teacher: "郭振华", credits: 4, semester: 5,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "计算机科学与技术"],
    prereqs: ["SE202"], status: "in_progress", score: null, layer: 2, row: 2,
    schedule: [{ day: 1, start: 1, span: 2 }, { day: 4, start: 3, span: 2 }], room: "信息楼 201",
    desc: "进程调度、死锁处理、虚拟内存管理与文件系统设计原理。"
  },
  {
    id: "SE204", code: "SE204", name: "算法导论", shortName: "算法导论",
    college: "软件学院", teacher: "唐立峰", credits: 3, semester: 4,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: ["SE202", "SE201"], status: "in_progress", score: null, layer: 2, row: 3,
    schedule: [{ day: 2, start: 3, span: 2 }], room: "软件楼 202",
    desc: "分治、动态规划、贪心、回溯与图算法复杂度分析。"
  },
  {
    id: "SE301", code: "SE301", name: "软件工程", shortName: "软件工程",
    college: "软件学院", teacher: "方敏", credits: 2, semester: 5,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程"],
    prereqs: ["SE103", "SE202"], status: "recommended", score: null, layer: 3, row: 0,
    schedule: [{ day: 1, start: 6, span: 2 }], room: "软件楼 401",
    desc: "软件生命周期、需求工程、敏捷开发、UML 建模与软件测试规范。"
  },
  {
    id: "SE206", code: "SE206", name: "计算机网络", shortName: "计算机网络",
    college: "计算机学院", teacher: "沈宏伟", credits: 3, semester: 5,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "计算机科学与技术"],
    prereqs: ["SE203"], status: "locked", score: null, layer: 3, row: 1,
    schedule: [{ day: 3, start: 6, span: 2 }], room: "信息楼 405",
    desc: "TCP/IP 协议栈、路由转发、HTTP/HTTPS 与网络安全基础。需完成操作系统后解锁。"
  },
  {
    id: "SE302", code: "SE302", name: "编译原理", shortName: "编译原理",
    college: "计算机学院", teacher: "韩冰", credits: 3, semester: 5,
    category: "required", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "计算机科学与技术"],
    prereqs: ["SE203", "SE204"], status: "locked", score: null, layer: 3, row: 2,
    schedule: [{ day: 5, start: 3, span: 2 }], room: "信息楼 502",
    desc: "词法分析、语法分析、中间代码生成与优化。需先掌握操作系统与算法设计。"
  },
  {
    id: "SE303", code: "SE303", name: "机器学习导论", shortName: "机器学习",
    college: "人工智能学院", teacher: "宋佳宁", credits: 3, semester: 4,
    category: "elective", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能"],
    prereqs: ["SE102", "MA102", "MA201"], status: "locked", score: null, layer: 3, row: 3,
    schedule: [{ day: 4, start: 8, span: 2 }], room: "智算楼 301",
    desc: "监督学习、无监督学习、回归分类与集成模型。因先修课程《概率论》需巩固，当前尚未解锁。"
  },
  {
    id: "SE401", code: "SE401", name: "深度学习", shortName: "深度学习",
    college: "人工智能学院", teacher: "宋佳宁", credits: 3, semester: 5,
    category: "elective", subCategory: "major", inPlan: true, isPE: false, isE: false,
    majors: ["软件工程", "人工智能"],
    prereqs: ["SE303"], status: "locked", score: null, layer: 4, row: 3,
    schedule: [{ day: 2, start: 8, span: 2 }], room: "智算楼 402",
    desc: "神经网络、CNN、Transformer 与大模型训练实践。"
  },
  {
    id: "PE101", code: "PE101", name: "网球初级(身体素质训练)", shortName: "网球初级",
    college: "体育教学部", teacher: "李强", credits: 1, semester: 1,
    category: "other", subCategory: "pe", inPlan: true, isPE: true, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: [], status: "mastered", score: 90, layer: 0, row: 6,
    schedule: [], room: "网球场 2号",
    desc: "网球基本握拍、正反手挥拍与基础体能训练。"
  },
  {
    id: "PE102", code: "PE102", name: "网球高级", shortName: "网球高级",
    college: "体育教学部", teacher: "李强", credits: 1, semester: 3,
    category: "other", subCategory: "pe", inPlan: true, isPE: true, isE: false,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: ["PE101"], status: "available", score: null, layer: 1, row: 6,
    schedule: [{ day: 3, start: 8, span: 2 }], room: "网球场 1号",
    desc: "网球发球战术、双打配合与实战对抗，需先完成网球初级。"
  },
  {
    id: "EK101", code: "EK101", name: "创新创业基础(e课)", shortName: "创新创业(e课)",
    college: "创新创业学院", teacher: "线上慕课团队", credits: 2, semester: 3,
    category: "elective", subCategory: "general", inPlan: true, isPE: false, isE: true,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: [], status: "available", score: null, layer: 1, row: 5,
    schedule: [{ day: 5, start: 6, span: 2 }], room: "线上平台",
    desc: "通识选修 e 课，涵盖商业模式画布、项目路演与精益创业方法论。"
  },
  {
    id: "EK102", code: "EK102", name: "数字媒体与艺术鉴赏(e课)", shortName: "艺术鉴赏(e课)",
    college: "艺术学院", teacher: "线上慕课团队", credits: 2, semester: 2,
    category: "elective", subCategory: "general", inPlan: false, isPE: false, isE: true,
    majors: ["软件工程", "人工智能", "计算机科学与技术"],
    prereqs: [], status: "mastered", score: 94, layer: 1, row: 4,
    schedule: [], room: "线上平台",
    desc: "通识拓展 e 课，介绍现代数字艺术、交互美学与视觉叙事。"
  }
];

export const INITIAL_NOTES = {
  "SE207": {
    room: "实验楼 406",
    exam: "2026-12-22 14:00（大作业答辩）",
    book: "《JavaScript 高级程序设计》第4版",
    memo: "完成课程管理系统有向知识图谱与课表双向联动模块，准备答辩演示数据。"
  },
  "SE203": {
    room: "信息楼 201",
    exam: "2026-12-28 09:00",
    book: "《操作系统概念》第10版",
    memo: "实验三：模拟页面置换算法（LRU 与 Clock），下周五前提交实验报告。"
  },
  "SE204": {
    room: "软件楼 202",
    exam: "2026-12-25 14:00",
    book: "《算法导论》第3版",
    memo: "整理动态规划与最短路径专题题单。"
  },
  "GE102": {
    room: "人文楼 108",
    exam: "2026-12-18 10:00（开卷）",
    book: "《中国近现代史纲要》2023版",
    memo: "期末论文需在 12月14日 前提交至课程平台。"
  }
};

export const INITIAL_TASKS = [
  { id: "t1", courseId: "SE207", title: "提交前端大作业初稿与图谱交互原型", dueDate: "2026-12-06", priority: "high", done: false, note: "重点演示增强可视效果与课表定位" },
  { id: "t2", courseId: "SE203", title: "操作系统实验三：虚拟内存调度报告", dueDate: "2026-12-08", priority: "high", done: false, note: "附带 C++ 测试代码与截图" },
  { id: "t3", courseId: "GE102", title: "近现代史纲要课程论文提交", dueDate: "2026-12-13", priority: "medium", done: false, note: "2500字以上，PDF 格式" },
  { id: "t4", courseId: "SE204", title: "算法设计第6次 OJ 作业（动态规划）", dueDate: "2026-12-16", priority: "medium", done: false, note: "至少 AC 4题" },
  { id: "t5", courseId: "MA201", title: "整理概率论重修错题集", dueDate: "2026-12-20", priority: "low", done: false, note: "复习贝叶斯公式与常见分布" },
  { id: "t6", courseId: "SE207", title: "完成课程检索表格排序与筛选联调", dueDate: "2026-12-01", priority: "low", done: true, note: "已验收通过" }
];

export const STATUS_META = {
  mastered: { label: "已掌握", short: "已修", badge: "bg-emerald-100 text-emerald-700 border-emerald-200", dot: "#10b981" },
  in_progress: { label: "学习中", short: "在修", badge: "bg-blue-100 text-blue-700 border-blue-200", dot: "#3b82f6" },
  available: { label: "可以学习", short: "可选", badge: "bg-sky-50 text-sky-700 border-sky-300", dot: "#0ea5e9" },
  locked: { label: "尚未解锁", short: "未解锁", badge: "bg-slate-100 text-slate-500 border-slate-200", dot: "#94a3b8" },
  recommended: { label: "推荐下一门", short: "推荐", badge: "bg-amber-100 text-amber-800 border-amber-300", dot: "#f59e0b" },
  failed: { label: "挂科或需巩固", short: "需巩固", badge: "bg-rose-100 text-rose-700 border-rose-300", dot: "#ef4444" }
};
