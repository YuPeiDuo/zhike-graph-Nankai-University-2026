# 智课图谱 · 课程知识图谱与培养计划管理系统

> 南开大学软件学院《前端开发实训》课程设计 · **Web 方向**
> Vue 3 + Vite + Vue Router + Pinia 前端 + Node.js 后端
> 项目仓库：[YuPeiDuo/zhike-graph-Nankai-University-2026](https://github.com/YuPeiDuo/zhike-graph-Nankai-University-2026)

## 项目背景

培养计划、先修关系和课程安排分散在教务系统、课件和聊天记录里，学生整理自己的课程时很难回答三个问题：**这门课在哪个学期修、它属于哪个课程类型、它和后面的课是什么关系？**

智课图谱把「账号课程 → 培养计划 → 课程知识图谱 → 课表 → 任务提醒」串成一条完整的业务链路：每个账号从空课程开始，自己录入课程的名称、代码、学分、课程类型、学期、时间与先修关系；在培养计划里按 8 个学期查看安排，在知识图谱里查看先修关系并编辑，在课表里记录教室、教材和考试，在任务提醒里跟进作业与实验截止时间。

## 目标用户

| 用户 | 场景 | 核心诉求 |
| --- | --- | --- |
| 本科生（主要） | 录入和规划自己的课程、期末复习前 | 课程如何按学期安排、先修关系如何、上课时间会不会冲突 |
| 低年级学生 / 转专业学生 | 刚接触培养方案 | 8 个学期整体路线、必修与选修结构 |
| 辅导员 / 课程负责人（次要） | 查看培养方案落实情况 | 模块学分完成度、挂科风险 |
| 课程演示与答辩 | 课堂展示 | 完整流程可演示、数据可解释 |

> 当前版本是面向个人的课程规划与学习管理工具，不含管理员、教师或班级管理角色；辅导员 / 课程负责人仅作为后续扩展的使用场景。

## 功能列表

| 模块 | 功能 |
| --- | --- |
| 登录与注册 | 登录 / 注册双标签；注册填写姓名、专业、学号、密码、确认密码，由 Node 后端校验后写入用户数据（密码 scrypt 加盐哈希）；未注册学号不能登录；登录会话保存在 localStorage；未登录访问自动跳转登录页 |
| 培养计划 | 每个账号初始为空（已获/应修/在修/均分/预警均为 0）；用户添加的课程按开课学期自动进入第 1–8 学期，按 7 种课程类型统计模块学分完成度；支持「按学期」「按模块明细」两种视图；统计已获学分、在修学分、已通过课程均分、预警与待修 |
| 课程检索 | 按编号 / 名称 / 任课教师 / 助教 / 课程类型 / 课程类别搜索；按「必修（专业/通识）」「选修（专业/通识）」分组筛选；按代码、名称、课程类型、学期排序；常规表格 + 树状图谱双视图；右上角可**添加课程**（名称、代码、类别、课程类型、状态、成绩、学分、任课教师、助教、学期、多个时间段、周数、最多 9 个先修关系）；支持编辑与删除 |
| 课程知识图谱 | 按 8 个学期分列展示用户添加的全部课程（放在对应学期的最后位置），箭头表示先修关系；已修绿色圆圈白色对勾、在修蓝色、需巩固红色、未修白色；点击任意课程可编辑课程信息与先修关系，支持悬停高亮、拖动画布、缩放与定位 |
| 我的课表 | 只展示状态为「在修」的课程；支持第 1–20 周切换，课程按各自周数和时间段显示；点击课程可更改上课时间与周数（对所有周生效）、**在本周移除**（可恢复）；学习备注只能在本页编辑，支持跳转图谱 / 表格定位 |
| 任务提醒 | 新增课程任务（关联课程必须选择已添加的课程）、按全部/本周/本月/已完成筛选、按课程过滤、勾选完成、删除、逾期提示；无课程时不能创建任务 |
| 数据持久化 | 课程、学习备注、任务按账号保存在服务端 `server/data/profiles.json`，登录后自动加载、修改后自动保存；账号数据保存在 `server/data/users.json`；登录会话保存在 localStorage |

## 页面结构

路由表（`src/router/index.js`）：

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/login` | LoginView | 登录 / 注册表单 + 校验；已登录访问自动跳转 `/search` |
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
│   ├── ScheduleView     → ScheduleCourseModal
│   ├── SearchView       → SearchSidebar, GraphCanvas | CourseTable
│   └── TasksView
├── CourseFormModal      添加 / 编辑课程弹窗（含先修关系）
├── NoteModal            学习备注弹窗（仅我的课表使用）
├── ToastHost            全局提示
└── StatusBadge          课程状态徽章（PlanCourseChip / CourseTable 内部复用）
```

核心业务流程：**注册 / 登录 → 添加课程（名称 / 类别 / 课程类型 / 状态 / 成绩 / 学分 / 学期 / 时间 / 先修关系）→ 培养计划（按 8 学期与 7 种课程类型统计）→ 课程检索 / 知识图谱（查看与编辑先修关系、删除课程）→ 我的课表（记录备注）→ 任务提醒（跟进作业）**。

## 技术栈

| 技术 | 版本 | 用途 |
| --- | --- | --- |
| Vue 3 | 3.5 | 组件化视图、响应式数据、`<script setup>` |
| Vite | 6 | 开发服务器、生产构建、代码分割 |
| Vue Router | 4 | 页面路由、query 参数、导航守卫 |
| Pinia | 2 | 用户 / 课程 / 任务 / 界面四类共享状态 |
| Tailwind CSS | 3.4 | 布局、响应式与设计系统 |
| lucide-vue-next | 0.460 | 图标组件 |
| localStorage | - | 保存登录会话（令牌 + 用户信息） |
| Node.js 后端 | 20.19+ | 原生 http / crypto 实现注册、登录、令牌校验与学习档案接口，账号与档案落盘 JSON |
| Vitest | 3 | 逻辑单元测试 |
| ESLint + Prettier | 9 / 3 | 代码规范与格式化 |

## 运行步骤

如果本地还没有代码，可以先克隆仓库：

```bash
git clone https://github.com/YuPeiDuo/zhike-graph-Nankai-University-2026.git
cd zhike-graph-Nankai-University-2026
```

已有本地工程可跳过克隆，直接从安装依赖开始。

环境要求：Node.js ≥ 20.19（推荐 22 LTS）。

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev
# 浏览器访问 http://localhost:5173

# 3. 注册并登录
# 首次打开先点「注册」，填写姓名、专业、学号、密码、确认密码；
# 注册成功后使用学号和密码登录（未注册的学号无法登录）
```

> 项目同时兼容 pnpm：`pnpm install && pnpm dev`。
>
> 开发与预览服务器已内置 `/api` 后端接口（认证 + 学习档案，见下方「后端与账号认证」），无需单独启动后端进程。

### 在线预览说明

当前仓库尚未部署可公网访问的在线演示地址。GitHub 仓库只托管源代码；本项目的注册 / 登录与学习档案依赖 Node.js 接口，GitHub Pages 只能托管静态页面，无法独立运行完整功能。需要在线演示时，可将构建产物与 `server/index.mjs` 部署到支持 Node.js 的平台，或按上面的方式在本地运行。

### 常见问题：为什么不能直接双击 index.html？

本项目是 Vite 工程，`index.html` 只是入口模板，需要经过开发服务器编译后再访问。直接双击时浏览器以 `file://` 协议打开，会因安全策略拦截 ES Module 脚本，页面不会渲染应用（现在会显示一段操作提示）。

- **Windows 一键启动**：双击项目根目录的 `启动项目.bat`，会自动检查 Node.js、安装依赖（首次）、启动服务器并打开浏览器。
- 或者手动执行 `npm install` → `npm run dev`，再访问 `http://127.0.0.1:5173/`。
- 或者执行 `npm run build` → `npm run preview`，访问 `http://127.0.0.1:4173/`。

## 后端与账号认证

项目内置一个基于 Node.js 原生模块（`node:http` / `node:crypto`）实现的轻量后端：

- 开发与预览时由 `vite.config.js` 的认证插件直接挂载，`npm run dev` 一条命令即可同时拥有前端与 `/api` 接口，无需另起进程。
- 也可以执行 `npm run build && npm run start`，用 `server/index.mjs` 在 `http://127.0.0.1:3001` 同时提供接口与构建后的页面。

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/auth/register` | POST | 注册：校验姓名、专业、学号（7 位数字）、密码（≥ 6 位）与确认密码；学号重复返回错误；密码经 scrypt 加盐哈希后写入 `server/data/users.json` |
| `/api/auth/login` | POST | 登录：学号必须已注册且密码匹配，返回登录令牌与用户信息；未注册学号提示先注册 |
| `/api/auth/me` | GET | 校验 `Authorization: Bearer <token>`，返回当前用户 |
| `/api/auth/logout` | POST | 退出登录（无状态令牌，由前端清除本地会话） |
| `/api/profile` | GET | 读取当前账号的学习档案（课程、备注、任务），新账号为空 |
| `/api/profile` | PUT | 保存当前账号的学习档案（需携带登录令牌） |

- 登录令牌使用 HMAC-SHA256 签名，有效期 7 天；密钥可用环境变量 `ZHIKE_TOKEN_SECRET` 覆盖，用户数据文件可用 `ZHIKE_USERS_FILE` 覆盖，学习档案文件可用 `ZHIKE_PROFILES_FILE` 覆盖。
- 登录页提供「登录 / 注册」两个标签：注册需填写姓名、专业、学号、密码、确认密码，注册成功后回到登录页，再用学号和密码登录；专业由用户输入，不再选择三个固定专业。
- 每个账号注册后课程列表为空，需要自己添加课程；账号的课程、备注、任务都保存在服务端档案中，下次登录同一账号仍然保留。
- 学习备注只能在「我的课表」页面编辑。

## 构建步骤

```bash
npm run build     # 生产构建，输出到 dist/
npm run preview   # 本地预览构建结果 http://localhost:4173
npm run lint      # ESLint 检查
npm run format    # Prettier 格式化
npm test          # Vitest 单元测试
```

构建结果：`dist/index.html` + `dist/assets/*`，路由页面按需拆分（登录、培养计划、检索、课表、任务各自独立 chunk）。

## 目录结构

```
zhike-graph/
├── index.html                # Vite 入口
├── package.json
├── vite.config.js            # 别名 @ -> src、开发/预览端口、认证接口中间件
├── vitest.config.js          # 单元测试配置
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
├── .prettierrc
├── 启动项目.bat               # Windows 一键启动（安装依赖 + 启动开发服务器 + 打开浏览器）
├── server/
│   ├── auth.js               # 注册 / 登录校验、scrypt 密码哈希、HMAC 令牌
│   ├── api.js                # /api/auth/* 与 /api/profile 接口处理
│   ├── profile.js            # 学习档案读取 / 保存（profiles.json）
│   ├── index.mjs             # 独立服务（API + dist 静态页面）
│   └── data/                 # 运行时生成：users.json、profiles.json（不纳入 Git）
├── public/
│   └── favicon.svg
├── src/
│   ├── main.js               # 创建应用、Pinia、路由、恢复登录态
│   ├── App.vue               # 布局壳 + 学习档案自动保存（防抖）
│   ├── router/index.js       # 路由表与登录守卫
│   ├── stores/
│   │   ├── user.js           # 登录会话与当前用户
│   │   ├── courses.js        # 当前账号的课程与学习备注
│   │   ├── tasks.js          # 任务提醒
│   │   └── ui.js             # 检索条件、图谱视图、弹窗等界面状态
│   ├── data/
│   │   └── courses.js        # 状态、课程类别（4 种）、课程类型（7 种）元信息
│   ├── services/
│   │   ├── courses.js        # 课程增删改、先修校验、时间冲突、检索筛选、培养计划与图谱模型
│   │   ├── tasks.js          # 任务新增与筛选
│   │   ├── graphLayout.js    # 图谱节点坐标
│   │   ├── api.js            # 认证与学习档案接口封装
│   │   ├── storage.js        # localStorage 登录会话读写
│   │   └── utils.js          # 日期、学分格式化
│   ├── composables/
│   │   ├── useToast.js       # 全局提示
│   │   └── useCourseLocate.js# 课程定位（跳转到图谱 / 常规视图）
│   ├── components/           # 14 个组件
│   └── views/                # 5 个页面
├── tests/services.test.js    # 24 个业务逻辑测试
├── tests/auth.test.js        # 9 个注册 / 登录 / 令牌测试
├── screenshots/              # 主要页面截图
├── docs/                     # 需求清单、小组分工、开发日志、考核自查清单
└── README.md
```

## 数据来源

| 数据 | 来源 | 说明 |
| --- | --- | --- |
| 初始课程 | 无 | 每个账号注册后课程、培养计划均为空，全部由用户自己添加 |
| 课程信息 | 用户添加 | 名称、代码、类别、课程类型、状态、成绩、学分、任课教师、助教、学期、时间段、周数、先修关系 |
| 用户账号 | 注册接口写入 | 姓名、专业、学号、加盐密码哈希，保存在 server/data/users.json（不纳入 Git） |
| 学习档案 | 用户操作后自动保存 | 课程、备注、任务按账号保存在 server/data/profiles.json（不纳入 Git） |

账号与学习档案保存在本机 `server/data/*.json`，登录会话保存在浏览器 localStorage；不与学校教务系统连接，请勿输入真实教务密码。

## 已知问题

- 每个账号初始没有课程，需要先到「课程检索」或「培养计划」添加课程；培养计划统计、课表、图谱和任务都会随添加的课程更新。
- 课程知识图谱按学期分列布局，节点较多时需要拖动或缩放查看，暂不支持自动布局算法。
- 账号与学习档案保存在服务端 JSON 文件中（server/data/*.json），适合课程演示；生产环境建议替换为数据库。
- 先修关系最多 9 个，不能重复、不能选择课程自身，也不能形成循环。
- 账号系统目前只支持注册 / 登录与个人学习档案，尚未实现找回密码、修改密码、邮箱或手机号绑定。
- 未接入学校教务系统，不能自动导入官方培养方案、课表或成绩，也不支持批量导入 / 导出课程；课程信息全部由用户手工录入。
- 生产构建使用 history 路由，部署到静态服务器时需要配置回退到 `index.html`；本地请使用 `npm run preview`。
- 登录令牌默认使用内置密钥签发，可通过环境变量 `ZHIKE_TOKEN_SECRET` 覆盖。

## 小组分工

> 5 人小组分工；项目由 Vue 3 前端与 Node.js 原生后端组成，注册 / 登录与学习档案由后端接口完成。

| 角色 | 成员 | 负责内容 |
| --- | --- | --- |
| 项目负责人 | 于沛铎 | 将内容迁移至Vue上，同时修改页面逻辑与后端系统 |
| 需求与原型 | 施添 | 设计整个项目，提供页面结构，功能清单与数据模型 |
| 页面与组件 | 祝嘉瑞 | 构建页面前端骨架，初步完成页面搭建并加入新功能 |
| 数据与交互 | 卜诗源 | 实现登录 / 注册页面与账号认证流程 |
| 展示负责人 | 杨志勇 | 进行展示视频的录制，写作演讲稿与提交前自查 |

> 每位成员的个人贡献说明见 [`docs/个人贡献说明.md`](docs/个人贡献说明.md)；完整分工与答辩安排见 [`docs/小组分工.md`](docs/小组分工.md)。

## 课程要求对照

| 考核要求 | 实现情况 |
| --- | --- |
| 至少 3 个页面 / 视图 | 5 个路由页面：登录 / 注册、培养计划、课表、检索、任务 |
| 至少 5 个有实际意义的 Vue 组件 | 14 个组件（课程表格、知识图谱、培养计划卡片、课程表单弹窗等） |
| 使用 Vue Router 实现页面切换 | 路由表 + `router-link` + `router.push/replace` + query 参数 + 登录守卫 |
| 至少一个表单和表单校验 | 注册表单（姓名、专业、学号、密码、确认密码）、登录表单（学号格式、密码）、添加课程表单（必填项/先修/时间冲突校验）、任务表单 |
| 至少一个列表数据处理功能 | 课程表格筛选排序、任务清单筛选与完成状态 |
| 搜索、筛选、排序、分页中至少两项 | 搜索 + 筛选 + 排序（3 项） |
| 至少使用一次共享状态管理 | Pinia 四个 store，跨页面共享课程状态与检索条件 |
| 至少实现一次数据持久化或 Mock 数据 | 登录会话存 localStorage；课程、备注、任务通过后端接口持久化到 JSON 文件；初始数据为空 |
| 适配桌面端和手机端 | Tailwind 响应式断点，移动端导航与单列布局（见 `screenshots/12-plan-mobile.png`） |
| 可执行 `npm install / dev / build` | 已配置并通过验证 |

> 逐项自查（技术栈、最低功能、交付物、README、常见扣分点、提交前 8 件事）见 [`docs/考核要求自查清单.md`](docs/考核要求自查清单.md)。

## 测试

```bash
npm test
```

33 个测试用例全部通过，覆盖：

- 课程创建校验、重复课程代码、成绩必填、学分/学期/状态校验
- 时间段与周数校验、时间冲突、修改上课时间、按周移除与恢复
- 先修关系最多 9 个、不能重复/选自己/成环，删除课程清理先修引用
- 搜索 / 筛选 / 排序、修改课程状态与成绩
- 培养计划初始为空、添加课程后的学分与均分统计、7 个课程类型
- 课程图谱 8 学期布局、添加顺序与先修连边
- 任务必须关联已有课程、日期与优先级校验
- 注册 / 登录 / 令牌 / 密码哈希 / 用户文件读写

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
| Git + GitHub | 版本管理与提交记录（仓库见文首，本地历史见 `git log`） |
| Node.js 22 + npm / pnpm | 依赖安装、开发与构建 |
| DeepSeek 对话式 AI 编程助手 | 辅助需求梳理、页面与样式草稿、代码生成与重构、Node.js 后端接口、调试、测试与文档整理；最终代码由组员在本地运行、人工检查并通过测试 |

课程初始为空，全部由用户自己添加（截图中的示例课程由演示账号录入）；图标来自 Lucide 开源图标库，未接入学校真实教务系统。

## 截图

**培养计划（按学期）**

![培养计划](screenshots/02-plan-semester.png)

**课程检索（树状知识图谱）**

![课程知识图谱](screenshots/05-search-graph.png)

| 页面 | 截图 |
| --- | --- |
| 登录 | `screenshots/01-login.png` |
| 注册 | `screenshots/16-register.png` |
| 培养计划（按学期） | `screenshots/02-plan-semester.png` |
| 培养计划（完整页） | `screenshots/03-plan-semester-full.png` |
| 培养计划（按模块） | `screenshots/04-plan-module.png` |
| 培养计划课程弹窗 | `screenshots/11-plan-course-modal.png` |
| 课程检索（树状图谱） | `screenshots/05-search-graph.png` |
| 课程检索（常规表格） | `screenshots/06-search-table.png` |
| 移动端课程检索表格 | `screenshots/13-search-table-mobile.png` |
| 我的课表 | `screenshots/07-schedule.png` |
| 课表课程时间调整 | `screenshots/15-schedule-course-modal.png` |
| 任务提醒 | `screenshots/09-tasks.png` |
| 添加课程（含先修关系） | `screenshots/14-custom-course-modal.png` |
| 编辑课程 | `screenshots/10-course-modal.png` |
| 移动端培养计划 | `screenshots/12-plan-mobile.png` |
