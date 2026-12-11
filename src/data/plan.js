// 智课图谱 · 软件工程 2025 级培养方案数据（8 个学期）
// 由原 demo 数据迁移为 ES Module。

// 普通脚本：由 index.html 按依赖顺序加载；无需 HTTP 服务。
// 智课图谱 · js/data/plan.js
//
// 数据来源：南开大学软件学院 软件工程专业 2025 级培养方案（根据教务系统截图整理）。
// 整理约定：
// 1. 只录入软件工程专业；按需求不录入「公共英语选修」「国际学分课程」「通识选修模块」三类课程。
// 2. required 对应培养方案中的「是否必修」；credits、semester、开课院系均与培养方案一致。
// 3. status 为演示账号（软件工程 · 第 3 学期）的修读情况：
//    mastered=已修、in_progress=在修、failed=需巩固（挂科）、pending=未修。
//    带 courseId 的课程会实时读取课程库中的修读状态与成绩，做到培养计划与课程检索联动。
// 4. semesterText 保留培养方案中的原始写法（如「1,2,3,4,5,6」「1夏」「6或8」）。

export const PLAN_STATUS_META = {
  mastered: {
    label: "已修",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    text: "text-emerald-600"
  },
  in_progress: {
    label: "在修",
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    text: "text-blue-600"
  },
  failed: {
    label: "需巩固",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    text: "text-rose-600"
  },
  pending: {
    label: "未修",
    badge: "bg-slate-100 text-slate-500 border-slate-200",
    dot: "bg-slate-300",
    text: "text-slate-500"
  }
};

export const PLAN_2025_SE = {
  year: "2025",
  major: "软件工程",
  college: "软件学院",
  title: "软件工程专业培养计划（2025）",
  subtitle: "本科 · 普通本科 · 软件学院 · 软件工程 · 2025 级",
  // 学校培养方案「全程总计」学分；本页不含公共英语选修、国际学分课程与通识选修，故单独说明。
  officialTotal: 150,
  currentSemester: 3,
  modules: [
    {
      id: "belief",
      name: "理想与信念教育类",
      kind: "通识必修",
      requiredCredits: 18,
      courses: [
        {
          code: "IPTD0024",
          name: "思想道德与法治",
          credits: 2.5,
          semester: 1,
          semesterText: "1",
          required: true,
          college: "马克思主义基础理论教学部",
          status: "mastered",
          score: 90
        },
        {
          code: "UPRC0001",
          name: "新生研讨课",
          credits: 1,
          semester: 1,
          semesterText: "1",
          required: true,
          college: "教务部",
          status: "mastered",
          score: 92
        },
        {
          code: "IPTD0012",
          name: "公能实践",
          credits: 2,
          semester: 1,
          semesterText: "1-6",
          required: true,
          college: "马克思主义基础理论教学部",
          status: "in_progress",
          note: "贯穿第 1-6 学期"
        },
        {
          code: "IPTD0016",
          name: "形势与政策",
          credits: 2,
          semester: 1,
          semesterText: "1-8",
          required: true,
          college: "马克思主义基础理论教学部",
          status: "in_progress",
          note: "贯穿第 1-8 学期"
        },
        {
          code: "IPTD0025",
          name: "马克思主义基本原理",
          credits: 2.5,
          semester: 2,
          semesterText: "2",
          required: true,
          college: "马克思主义基础理论教学部",
          status: "mastered",
          score: 85
        },
        {
          code: "IPTD0013",
          name: "中国近现代史纲要",
          credits: 2.5,
          semester: 3,
          semesterText: "3",
          required: true,
          college: "马克思主义基础理论教学部",
          status: "in_progress",
          courseId: "GE102"
        },
        {
          code: "IPTD0023",
          name: "毛泽东思想和中国特色社会主义理论体系概论",
          credits: 2.5,
          semester: 4,
          semesterText: "4",
          required: true,
          college: "马克思主义基础理论教学部",
          status: "pending"
        },
        {
          code: "IPTD0026",
          name: "习近平新时代中国特色社会主义思想概论",
          credits: 3,
          semester: 5,
          semesterText: "5",
          required: true,
          college: "马克思主义基础理论教学部",
          status: "pending"
        }
      ]
    },
    {
      id: "military",
      name: "军事体育与健康类",
      kind: "通识必修",
      requiredCredits: 11,
      courses: [
        {
          code: "MHEC0003",
          name: "大学生心理健康",
          credits: 2,
          semester: 1,
          semesterText: "1",
          required: true,
          college: "心理健康教育中心",
          status: "mastered",
          score: 91
        },
        {
          code: "MITD0003",
          name: "军事理论",
          credits: 2,
          semester: 1,
          semesterText: "1",
          required: true,
          college: "军事教研室",
          status: "mastered",
          score: 88
        },
        {
          code: "MITD0005",
          name: "军事技能训练",
          credits: 2,
          semester: 2,
          semesterText: "2",
          required: true,
          college: "军事教研室",
          status: "mastered",
          score: 90
        },
        {
          code: "UPRC0003",
          name: "国家安全教育",
          credits: 1,
          semester: 2,
          semesterText: "2",
          required: true,
          college: "教务部",
          status: "mastered",
          score: 93
        },
        {
          code: "—",
          name: "身体素质训练",
          credits: 1,
          semester: 1,
          semesterText: "体育",
          required: true,
          college: "体育教学部",
          status: "mastered",
          score: 89,
          group: "体育模块（4 学分）"
        },
        {
          code: "—",
          name: "特色马拉松",
          credits: 1,
          semester: 2,
          semesterText: "体育",
          required: true,
          college: "体育教学部",
          status: "mastered",
          score: 95,
          group: "体育模块（4 学分）"
        },
        {
          code: "—",
          name: "专项运动训练",
          credits: 2,
          semester: 3,
          semesterText: "体育",
          required: true,
          college: "体育教学部",
          status: "in_progress",
          group: "体育模块（4 学分）"
        }
      ]
    },
    {
      id: "common",
      name: "通识必修模块",
      kind: "通识必修",
      requiredCredits: 2,
      courses: [
        {
          code: "—",
          name: "艺术审美与文化思辨",
          credits: 2,
          semester: 4,
          semesterText: "—",
          required: true,
          college: "—",
          status: "pending",
          note: "通识必修模块，应修 2 学分；具体开课学期以教务安排为准"
        }
      ]
    },
    {
      id: "humanities",
      name: "人文基础与四史类",
      kind: "通识必修",
      requiredCredits: 4,
      courses: [
        {
          code: "LITE0244",
          name: "大学语文",
          credits: 2,
          semester: 3,
          semesterText: "3",
          required: true,
          college: "文学院",
          status: "in_progress"
        },
        {
          code: "ECON0340",
          name: "经济学原理",
          credits: 2,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "经济学院",
          status: "pending",
          group: "人文基础与四史模块（多选一）"
        },
        {
          code: "HIST0242",
          name: "史学通论",
          credits: 2,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "历史学院",
          status: "pending",
          group: "人文基础与四史模块（多选一）"
        },
        {
          code: "IPTD0022",
          name: "四史专题",
          credits: 2,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "马克思主义基础理论教学部",
          status: "pending",
          group: "人文基础与四史模块（多选一）"
        },
        {
          code: "LAWS0120",
          name: "法学概论",
          credits: 2,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "法学院",
          status: "pending",
          group: "人文基础与四史模块（多选一）"
        },
        {
          code: "PHIL0141",
          name: "哲学导论",
          credits: 2,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "哲学院",
          status: "pending",
          group: "人文基础与四史模块（多选一）"
        }
      ]
    },
    {
      id: "science",
      name: "数理基础类",
      kind: "通识必修",
      requiredCredits: 12,
      courses: [
        {
          code: "AMTD0033",
          name: "高等数学（A类）I",
          credits: 5,
          semester: 1,
          semesterText: "1",
          required: true,
          college: "高等数学教学部",
          status: "mastered",
          courseId: "MA101"
        },
        {
          code: "AMTD0034",
          name: "高等数学（A类）II",
          credits: 5,
          semester: 2,
          semesterText: "2",
          required: true,
          college: "高等数学教学部",
          status: "mastered",
          score: 84
        },
        {
          code: "CPTD0007",
          name: "大学基础物理实验",
          credits: 2,
          semester: 3,
          semesterText: "3",
          required: true,
          college: "大学物理及实验",
          status: "in_progress"
        }
      ]
    },
    {
      id: "major-required",
      name: "专业必修课",
      kind: "专业必修",
      requiredCredits: 43,
      courses: [
        {
          code: "SOFTO050",
          name: "毕业论文",
          credits: 6,
          semester: 8,
          semesterText: "8",
          required: true,
          college: "软件学院",
          status: "pending"
        },
        {
          code: "SOFTO006",
          name: "离散数学",
          credits: 4,
          semester: 3,
          semesterText: "3",
          required: true,
          college: "软件学院",
          status: "mastered",
          courseId: "SE201"
        },
        {
          code: "SOFTO168",
          name: "数据结构",
          credits: 4,
          semester: 3,
          semesterText: "3",
          required: true,
          college: "软件学院",
          status: "mastered",
          courseId: "SE202"
        },
        {
          code: "SOFTO161",
          name: "算法导论",
          credits: 3,
          semester: 4,
          semesterText: "4",
          required: true,
          college: "软件学院",
          status: "in_progress",
          courseId: "SE204"
        },
        {
          code: "SOFTO182",
          name: "机器学习导论",
          credits: 3,
          semester: 4,
          semesterText: "4",
          required: true,
          college: "软件学院",
          status: "pending",
          courseId: "SE303"
        },
        {
          code: "SOFTO213",
          name: "计算机组成原理",
          credits: 3,
          semester: 4,
          semesterText: "4",
          required: true,
          college: "软件学院",
          status: "pending"
        },
        {
          code: "SOFTO018",
          name: "创新研究与训练",
          credits: 1,
          semester: 2,
          semesterText: "2夏",
          term: "夏",
          required: true,
          college: "软件学院",
          status: "mastered",
          score: 90
        },
        {
          code: "SOFTO188",
          name: "企业实训",
          credits: 5,
          semester: 2,
          semesterText: "2夏",
          term: "夏",
          required: true,
          college: "软件学院",
          status: "mastered",
          score: 92
        },
        {
          code: "SOFTO022",
          name: "软件工程",
          credits: 2,
          semester: 5,
          semesterText: "5",
          required: true,
          college: "软件学院",
          status: "pending",
          courseId: "SE301"
        },
        {
          code: "SOFTO171",
          name: "操作系统",
          credits: 4,
          semester: 5,
          semesterText: "5",
          required: true,
          college: "软件学院",
          status: "in_progress",
          courseId: "SE203"
        },
        {
          code: "SOFTO179",
          name: "人工智能导论",
          credits: 2,
          semester: 5,
          semesterText: "5",
          required: true,
          college: "软件学院",
          status: "pending"
        },
        {
          code: "SOFTO007",
          name: "软件体系结构",
          credits: 2,
          semester: 6,
          semesterText: "6",
          required: true,
          college: "软件学院",
          status: "pending"
        },
        {
          code: "SOFTO201",
          name: "软件项目管理",
          credits: 1,
          semester: 6,
          semesterText: "6",
          required: true,
          college: "软件学院",
          status: "pending"
        },
        {
          code: "SOFTO208",
          name: "软件测试与维护",
          credits: 3,
          semester: 6,
          semesterText: "6",
          required: true,
          college: "软件学院",
          status: "pending"
        }
      ]
    },
    {
      id: "fundamental",
      name: "大类基础课程",
      kind: "大类基础",
      requiredCredits: 18,
      courses: [
        {
          code: "ARIN0014",
          name: "线性代数",
          credits: 4,
          semester: 1,
          semesterText: "1",
          required: true,
          college: "人工智能学院",
          status: "mastered",
          courseId: "MA102"
        },
        {
          code: "COSCO002",
          name: "高级语言程序设计2-1",
          credits: 3.5,
          semester: 1,
          semesterText: "1",
          required: true,
          college: "计算机学院",
          status: "mastered",
          score: 88
        },
        {
          code: "COSCO039",
          name: "高级语言程序设计2-2",
          credits: 2.5,
          semester: 2,
          semesterText: "2",
          required: true,
          college: "计算机学院",
          status: "mastered",
          score: 87
        },
        {
          code: "ELECO203",
          name: "大学物理学（一）",
          credits: 4,
          semester: 2,
          semesterText: "2",
          required: true,
          college: "电子信息与光学工程学院",
          status: "mastered",
          score: 82
        },
        {
          code: "SOFTO218",
          name: "概率论与数理统计",
          credits: 4,
          semester: 2,
          semesterText: "2",
          required: true,
          college: "软件学院",
          status: "failed",
          courseId: "MA201"
        }
      ]
    },
    {
      id: "major-elective",
      name: "专业选修课",
      kind: "专业选修",
      requiredCredits: 21,
      courses: [
        {
          code: "SOFTO060",
          name: "软件工程专业课导论",
          credits: 1,
          semester: 1,
          semesterText: "1夏",
          term: "夏",
          required: false,
          college: "软件学院",
          status: "mastered",
          score: 91,
          group: "专业选修模块（至少 1 门）"
        },
        {
          code: "SOFTO222",
          name: "软件基础与文化概论",
          credits: 2,
          semester: 3,
          semesterText: "3",
          required: false,
          college: "软件学院",
          status: "in_progress",
          group: "专业选修模块（至少 1 门）"
        },
        {
          code: "SOFTO223",
          name: "设计思维",
          credits: 2,
          semester: 4,
          semesterText: "4",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "专业选修模块（至少 1 门）"
        },
        {
          code: "SOFTO191",
          name: "区块链软件",
          credits: 2,
          semester: 8,
          semesterText: "6 或 8",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "专业选修模块（至少 1 门）"
        },
        {
          code: "SOFTO162",
          name: "数据库系统原理",
          credits: 4,
          semester: 4,
          semesterText: "4",
          required: false,
          college: "软件学院",
          status: "pending",
          courseId: "SE205",
          group: "计算机基础模块（至少 2 门）"
        },
        {
          code: "SOFTO165",
          name: "计算机图形学",
          credits: 3,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "计算机基础模块（至少 2 门）"
        },
        {
          code: "SOFTO166",
          name: "计算机网络",
          credits: 3,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "软件学院",
          status: "pending",
          courseId: "SE206",
          group: "计算机基础模块（至少 2 门）"
        },
        {
          code: "SOFTO167",
          name: "编译原理",
          credits: 3,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "软件学院",
          status: "pending",
          courseId: "SE302",
          group: "计算机基础模块（至少 2 门）"
        },
        {
          code: "SOFTO214",
          name: "计算机组成原理实验",
          credits: 1,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "计算机基础模块（至少 2 门）"
        },
        {
          code: "SOFTO226",
          name: "大代码实训",
          credits: 1,
          semester: 7,
          semesterText: "7",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "计算机基础模块（至少 2 门）"
        },
        {
          code: "SOFTO227",
          name: "麒麟操作系统开发与迁移",
          credits: 2,
          semester: 7,
          semesterText: "7",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "计算机基础模块（至少 2 门）"
        },
        {
          code: "SOFTO209",
          name: "高级语言编程实训1",
          credits: 2,
          semester: 2,
          semesterText: "2",
          required: false,
          college: "软件学院",
          status: "mastered",
          score: 93,
          group: "软件工程实训模块（至少 2 门）"
        },
        {
          code: "SOFTO215",
          name: "高级语言编程实训2",
          credits: 1.5,
          semester: 1,
          semesterText: "1夏",
          term: "夏",
          required: false,
          college: "软件学院",
          status: "mastered",
          score: 90,
          group: "软件工程实训模块（至少 2 门）"
        },
        {
          code: "SOFTO203",
          name: "前端开发实训",
          credits: 2,
          semester: 3,
          semesterText: "3",
          required: false,
          college: "软件学院",
          status: "in_progress",
          courseId: "SE207",
          group: "软件工程实训模块（至少 2 门）"
        },
        {
          code: "SOFTO229",
          name: "企业级AI软件设计与开发-理论与实践",
          credits: 2,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "软件工程实训模块（至少 2 门）"
        },
        {
          code: "SOFTO160",
          name: "JAVA语言与应用",
          credits: 3,
          semester: 4,
          semesterText: "4",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "软件编程与设计模块（至少 1 门）"
        },
        {
          code: "SOFTO173",
          name: "Python语言程序设计",
          credits: 3,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "软件编程与设计模块（至少 1 门）"
        },
        {
          code: "SOFTO202",
          name: "并行与分布式程序设计",
          credits: 3,
          semester: 5,
          semesterText: "5",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "软件编程与设计模块（至少 1 门）"
        },
        {
          code: "SOFTO224",
          name: "Rust程序设计",
          credits: 2,
          semester: 6,
          semesterText: "6",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "软件编程与设计模块（至少 1 门）"
        },
        {
          code: "SOFTO207",
          name: "数据科学",
          credits: 2,
          semester: 7,
          semesterText: "7",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "人工智能模块（至少 2 门）"
        },
        {
          code: "SOFTO047",
          name: "智能移动开发",
          credits: 3,
          semester: 6,
          semesterText: "6",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "人工智能模块（至少 2 门）"
        },
        {
          code: "SOFTO163",
          name: "计算机视觉",
          credits: 4,
          semester: 6,
          semesterText: "6",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "人工智能模块（至少 2 门）"
        },
        {
          code: "SOFTO211",
          name: "人工智能物联网导论",
          credits: 2,
          semester: 6,
          semesterText: "6",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "人工智能模块（至少 2 门）"
        },
        {
          code: "SOFTO225",
          name: "大语言模型",
          credits: 1,
          semester: 6,
          semesterText: "6",
          required: false,
          college: "软件学院",
          status: "pending",
          group: "人工智能模块（至少 2 门）"
        }
      ]
    }
  ]
};
