# 智课图谱 · 课程知识图谱与培养计划管理系统

> 南开大学软件学院《前端开发实训》课程设计 · **Web 方向**
> Vue 3 + Vite + Vue Router + Pinia 工程化项目

## 项目背景

培养计划、先修关系和课程安排分散在教务系统、课件和聊天记录里，学生在选课和规划学期时很难回答三个问题：**这门课什么时候开、我能不能选、它和后面的课是什么关系？**

智课图谱把「培养计划 → 课程知识图谱 → 课表 → 任务提醒」串成一条完整的业务链路：在培养计划里看 8 个学期要修什么，在知识图谱里看先修依赖并切换修读状态，在课表里记录教室、教材和考试，在任务提醒里跟进作业与实验截止时间。

## 目标用户

| 用户 | 场景 | 核心诉求 |
| --- | --- | --- |
| 软件工程 / 计算机类本科生（主要） | 每学期选课前、期末复习前 | 我该修哪些课、先修是否满足、会不会冲突 |
| 低年级学生 / 转专业学生 | 刚接触培养方案 | 8 个学期整体路线、必修与选修结构 |
| 辅导员 / 课程负责人（次要） | 查看培养方案落实情况 | 模块学分完成度、挂科风险 |
| 课程演示与答辩 | 课堂展示 | 完整流程可演示、数据可解释 |

## 功能列表

| 模块 | 功能 |
| --- | --- |
| 登录 | 学号 / 密码 / 专业表单，学号格式与密码校验，未登录访问自动跳转登录页 |
| 培养计划 | 软件工程 2025 级 8 个学期、7 个模块共 56 门课程；每门课标注**必修/选修**与**已修/在修/未修/需巩固**；支持「按学期」「按模块明细」两种视图；统计已获学分、在修学分、均分、预警与模块完成度 |
| 课程检索 | 按编号 / 名称 / 教师搜索；按「必修（专业/通识）」「选修（专业/通识）」分组筛选；按编号、名称、学院、学期排序；常规表格 + 树状图谱双视图；常规视图右上角可**自定义添加课程**（名称、类别、状态、**多个上课时间段、起始/结束周数**，时间段或周数冲突则创建失败），自定义课程只出现在检索与课表 |
| 课程知识图谱 | 按 8 个学期分列展示培养计划课程，箭头表示课程之间的先修关系；通识与思政课程在下方单独成路径、互不连边；点击任意课程可查看先修/后续并切换修读状态（同步培养计划与图谱），支持状态着色、悬停高亮、拖动画布、缩放与定位 |
| 我的课表 | 支持第 1–20 周切换，课程按各自周数显示；点击课程可更改上课时间与周数（对所有周生效）、**在本周移除**（可恢复）；记录教室、教材、考试与学习任务备注，支持跳转图谱 / 表格定位 |
| 任务提醒 | 新增课程任务、按全部/本周/本月/已完成筛选、按课程过滤、勾选完成、删除、逾期提示 |
| 数据持久化 | 课程状态、学习备注、任务按「学号 + 专业」写入 localStorage，刷新与重新登录后保留 |

## 页面结构

路由表（`src/router/index.js`）：

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/login` | LoginView | 登录表单 + 校验；已登录访问自动跳转 `/search` |
| `/plan` | PlanView | 培养计划总览、模块进度、学期/模块明细 |
| `/schedule` | ScheduleView | 周课表与学习备注 |
| `/search?view=graph` | SearchView | 课程检索 · 树状图谱（默认） |
| `/search?view=table` | SearchView | 课程检索 · 常规表格 |
| `/tasks` | TasksView | 任务提醒 |

`view` 作为路由 query 参数传递，页面切换使用 `router.push / router.replace`，并在 `beforeEach` 中做登录守卫。

组件结构：

```
App.vue
├── AppHeader            顶部导航 / 用户信息 / 退出
├── RouterView
│   ├── LoginView
│   ├── PlanView         → StatCard, ModuleProgress, PlanSemesterRow, PlanCourseChip, PlanModuleTable
│   ├── ScheduleView
│   ├── SearchView       → SearchSidebar, GraphCanvas | CourseTable, CustomCourseModal
│   └── TasksView
├── CourseModal          课程详情 / 培养方案课程详情（共享弹窗）
├── NoteModal            学习备注弹窗
└── ToastHost            全局提示
```

核心业务流程：**登录 → 培养计划（看 8 学期安排）→ 课程检索 / 知识图谱（看先修关系、切换状态、自定义加课）→ 我的课表（记录备注）→ 任务提醒（跟进作业）**。

## 技术栈

| 技术 | 版本 | 用途 |
| --- | --- | --- |
| Vue 3 | 3.5 | 组件化视图、响应式数据、`<script setup>` |
| Vite | 6 | 开发服务器、生产构建、代码分割 |
| Vue Router | 4 | 页面路由、query 参数、导航守卫 |
| Pinia | 2 | 用户 / 课程 / 任务 / 界面四类共享状态 |
| Tailwind CSS | 3.4 | 布局、响应式与设计系统 |
| lucide-vue-next | 0.460 | 图标组件 |
| localStorage | - | 按学号 + 专业持久化学习记录 |
| Vitest | 3 | 逻辑单元测试 |
| ESLint + Prettier | 9 / 3 | 代码规范与格式化 |

## 运行步骤

环境要求：Node.js ≥ 20.19（推荐 22 LTS）。

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev
# 浏览器访问 http://localhost:5173

# 3. 登录演示账号
# 学号：2024081201   密码：123456   专业：软件工程
```

> 项目同时兼容 pnpm：`pnpm install && pnpm dev`。

### 常见问题：为什么不能直接双击 index.html？

本项目是 Vite 工程，`index.html` 只是入口模板，需要经过开发服务器编译后再访问。直接双击时浏览器以 `file://` 协议打开，会因安全策略拦截 ES Module 脚本，页面不会渲染应用（现在会显示一段操作提示）。

- **Windows 一键启动**：双击项目根目录的 `启动项目.bat`，会自动检查 Node.js、安装依赖（首次）、启动服务器并打开浏览器。
- 或者手动执行 `npm install` → `npm run dev`，再访问 `http://127.0.0.1:5173/`。
- 或者执行 `npm run build` → `npm run preview`，访问 `http://127.0.0.1:4173/`。

## 构建步骤

```bash
npm run build     # 生产构建，输出到 dist/
npm run preview   # 本地预览构建结果 http://localhost:4173
npm run lint      # ESLint 检查
npm run format    # Prettier 格式化
npm test          # Vitest 单元测试
```

构建结果：`dist/index.html` + `dist/assets/*`，共约 230 KB（gzip 约 85 KB），路由页面按需拆分（登录、培养计划、检索、课表、选课、任务各自独立 chunk）。

## 目录结构

```
zhike-graph/
├── index.html                # Vite 入口
├── package.json
├── vite.config.js            # 别名 @ -> src、开发/预览端口
├── vitest.config.js          # 单元测试配置
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
├── .prettierrc
├── 启动项目.bat               # Windows 一键启动（安装依赖 + 启动开发服务器 + 打开浏览器）
├── public/
│   └── favicon.svg
├── src/
│   ├── main.js               # 创建应用、Pinia、路由、恢复登录态
│   ├── App.vue               # 布局壳 + 数据持久化 watch
│   ├── router/index.js       # 路由表与登录守卫
│   ├── stores/
│   │   ├── user.js           # 登录用户与专业
│   │   ├── courses.js        # 课程库、学习备注、修读状态
│   │   ├── tasks.js          # 任务提醒
│   │   └── ui.js             # 检索条件、图谱视图、弹窗等界面状态
│   ├── data/
│   │   ├── courses.js        # 22 门课程库 + 备注 + 任务 + 状态元信息
│   │   └── plan.js           # 软件工程 2025 级培养方案（56 门）
│   ├── services/
│   │   ├── courses.js        # 检索、先修校验、状态切换、培养计划模型
│   │   ├── tasks.js          # 任务新增与筛选
│   │   ├── graphLayout.js    # 图谱节点坐标
│   │   ├── storage.js        # localStorage 读写
│   │   └── utils.js          # 日期、学分格式化
│   ├── composables/
│   │   ├── useToast.js       # 全局提示
│   │   └── useCourseLocate.js# 课程定位（路由跳转 + 状态设置）
│   ├── components/           # 13 个组件
│   └── views/                # 6 个页面
├── tests/services.test.js    # 34 个逻辑单元测试
├── screenshots/              # 主要页面截图
├── docs/                     # 需求清单、小组分工、开发日志、考核自查清单
└── README.md
```

## 数据来源

| 数据 | 来源 | 说明 |
| --- | --- | --- |
| 课程库 | 项目内置 Mock 数据 | 22 门课程，含编号、学分、先修、教师、上课时间、状态 |
| 培养方案 | 学校教务系统培养计划整理 | 软件工程 2025 级，8 个学期 56 门课程；**未列入**公共英语选修、国际学分课程、通识选修模块、体育课程，以及公能实践、形势与政策、艺术审美、四史选修与哲学导论等课程 |
| 本学期课表 | 教务系统课表整理 | 2026-2027 学年第一学期 8 门课程；默认第 1–16 周开课，可在课表中修改周数或按周移除 |
| 修读状态 / 成绩 | 演示数据 | 与课程库联动的 14 门课程实时读取课程状态，其余按培养方案演示进度 |
| 备注 / 任务 | 演示数据 | 首次打开内置 4 条学习备注、6 条任务 |

所有数据均为本地演示数据，不与学校教务系统连接，请勿输入真实教务密码。

## 已知问题

- 培养方案只录入了软件工程专业；人工智能、计算机科学与技术专业的培养计划页由课程库中的培养计划课程实时生成，课程数量较少。
- 课程知识图谱按学期分列布局，节点较多时需要拖动或缩放查看，暂不支持自动布局算法。
- 数据保存在浏览器 localStorage 中，按学号 + 专业隔离；清除浏览器数据、更换浏览器或移动域名会丢失记录。
- 项目没有后端服务，选课、成绩、任务状态均只在本机生效，不支持跨设备同步。
- 生产构建使用 history 路由，部署到静态服务器时需要配置回退到 `index.html`；本地请使用 `npm run preview`。
- 登录仅用于本地演示，密码固定为 123456，未接入真实身份认证。

## 小组分工

> 5 人小组分工；本项目为纯前端应用，数据与交互部分以 Mock 数据 + Pinia + localStorage 实现演示版数据层。

| 角色 | 成员 | 负责内容 |
| --- | --- | --- |
| 项目负责人 | 于沛铎 | 进度协调、Vue 3 + Vite 工程迁移、功能微调与构建验证 |
| 需求与原型 | 施添 | 项目设计、页面结构与草稿、功能清单与数据模型 |
| 页面与组件 | 祝嘉瑞 | 6 个页面与 13 个组件、Tailwind 样式、响应式与图谱交互 |
| 数据与交互 | 卜诗源 | Pinia 状态管理、先修与选课逻辑、localStorage 持久化（纯前端数据层） |
| 展示负责人 | 杨志勇 | 页面截图、演示动线、答辩材料与提交前自查 |

> 每位成员的个人贡献说明见 [`docs/个人贡献说明.md`](docs/个人贡献说明.md)；完整分工与答辩安排见 [`docs/小组分工.md`](docs/小组分工.md)。

## 课程要求对照

| 考核要求 | 实现情况 |
| --- | --- |
| 至少 3 个页面 / 视图 | 6 个路由页面：登录、培养计划、课表、检索、选课、任务 |
| 至少 5 个有实际意义的 Vue 组件 | 13 个组件（课程表格、知识图谱、培养计划卡片、弹窗等） |
| 使用 Vue Router 实现页面切换 | 路由表 + `router-link` + `router.push/replace` + query 参数 + 登录守卫 |
| 至少一个表单和表单校验 | 登录表单（学号格式、密码）、任务表单（内容、日期、课程、优先级） |
| 至少一个列表数据处理功能 | 课程表格筛选排序、任务清单筛选与完成状态 |
| 搜索、筛选、排序、分页中至少两项 | 搜索 + 筛选 + 排序（3 项） |
| 至少使用一次共享状态管理 | Pinia 四个 store，跨页面共享课程状态与检索条件 |
| 至少实现一次数据持久化或 Mock 数据 | localStorage 持久化 + 内置 Mock 数据 |
| 适配桌面端和手机端 | Tailwind 响应式断点，移动端导航与单列布局（见 `screenshots/12-plan-mobile.png`） |
| 可执行 `npm install / dev / build` | 已配置并通过验证 |

> 逐项自查（技术栈、最低功能、交付物、README、常见扣分点、提交前 8 件事）见 [`docs/考核要求自查清单.md`](docs/考核要求自查清单.md)。

## 测试

```bash
npm test
```

34 个测试用例，覆盖：

- 课程库数据完整性、先修关系无环
- 搜索 / 筛选 / 排序、图谱可见性
- 先修校验、状态切换、时间冲突、退选恢复挂科
- 培养方案 8 学期 / 7 模块 / 56 门课程、学分统计、状态联动
- 课程图谱按学期分列、通识课程独立路径、先修连边与计划课程状态切换
- 自定义课程的创建、多时间段与周数校验、时间冲突、只出现在检索/课表、删除
- 课表周数切换数据、更改上课时间、本周移除与恢复
- 培养计划在修课程与本学期课表一致
- 任务新增校验与筛选、周/月日期边界

## 参考资料与工具

**参考文档**

- Vue 3：https://cn.vuejs.org/
- Vite：https://cn.vite.dev/
- Vue Router：https://router.vuejs.org/zh/
- Pinia：https://pinia.vuejs.org/zh/
- Tailwind CSS：https://tailwindcss.com/docs
- Lucide 图标：https://lucide.dev/icons/
- Vitest：https://vitest.dev/
- ESLint / Prettier：https://eslint.org/ 、https://prettier.io/

**开发工具**

| 工具 | 用途 |
| --- | --- |
| VS Code | 代码编辑、Vue 插件、ESLint / Prettier 集成 |
| Chrome / Edge DevTools | 页面调试、响应式与性能检查 |
| Git + 远程仓库 | 版本管理与提交记录（见 `git log`） |
| Node.js 22 + npm / pnpm | 依赖安装、开发与构建 |
| AI 编程助手 | 辅助生成样式草稿与示例课程数据、排查构建问题；核心业务逻辑由组员逐行理解、调试并通过测试 |

演示数据与课程图标均来自项目内置 Mock 数据与 Lucide 开源图标库，未接入学校真实教务系统。

## 截图

**培养计划（按学期）**

![培养计划](screenshots/02-plan-semester.png)

**课程检索（树状知识图谱）**

![课程知识图谱](screenshots/05-search-graph.png)

| 页面 | 截图 |
| --- | --- |
| 登录 | `screenshots/01-login.png` |
| 培养计划（按学期） | `screenshots/02-plan-semester.png` |
| 培养计划（按模块） | `screenshots/04-plan-module.png` |
| 课程检索（树状图谱） | `screenshots/05-search-graph.png` |
| 课程检索（常规表格） | `screenshots/06-search-table.png` |
| 我的课表 | `screenshots/07-schedule.png` |
| 课表课程时间调整 | `screenshots/15-schedule-course-modal.png` |
| 任务提醒 | `screenshots/09-tasks.png` |
| 自定义添加课程 | `screenshots/14-custom-course-modal.png` |
| 移动端 | `screenshots/12-plan-mobile.png` |
