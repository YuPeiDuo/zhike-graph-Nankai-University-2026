/** 智课图谱 · 课程数据字典（所有课程均由用户自己添加） */

export const STATUS_META = {
  mastered: {
    label: "已修",
    short: "已修",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dot: "#10b981",
    fill: "#10b981",
    stroke: "#059669",
    icon: "✓",
    iconColor: "#ffffff"
  },
  in_progress: {
    label: "在修",
    short: "在修",
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    dot: "#3b82f6",
    fill: "#3b82f6",
    stroke: "#1d4ed8",
    icon: "学",
    iconColor: "#ffffff"
  },
  failed: {
    label: "需巩固",
    short: "需巩固",
    badge: "bg-rose-100 text-rose-700 border-rose-300",
    dot: "#ef4444",
    fill: "#ef4444",
    stroke: "#b91c1c",
    icon: "!",
    iconColor: "#ffffff"
  },
  pending: {
    label: "未修",
    short: "未修",
    badge: "bg-slate-100 text-slate-500 border-slate-300",
    dot: "#94a3b8",
    fill: "#ffffff",
    stroke: "#cbd5e1",
    icon: "",
    iconColor: "#94a3b8"
  }
};

export const CATEGORY_OPTIONS = [
  { value: "majorRequired", label: "专业必修", category: "required", subCategory: "major" },
  { value: "generalRequired", label: "通识必修", category: "required", subCategory: "general" },
  { value: "majorElective", label: "专业选修", category: "elective", subCategory: "major" },
  { value: "generalElective", label: "通识选修", category: "elective", subCategory: "general" }
];

export const MODULE_OPTIONS = [
  { value: "belief", label: "理想与信念教育类", kind: "通识必修" },
  { value: "military", label: "军事体育与健康类", kind: "通识必修" },
  { value: "humanities", label: "人文基础与四史类", kind: "通识必修" },
  { value: "science", label: "数理基础类", kind: "通识必修" },
  { value: "majorRequired", label: "专业必修课", kind: "专业必修" },
  { value: "fundamental", label: "大类基础课程", kind: "大类基础" },
  { value: "majorElective", label: "专业选修课", kind: "专业选修" }
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORY_OPTIONS.map((item) => [item.value, item]));
export const MODULE_MAP = Object.fromEntries(MODULE_OPTIONS.map((item) => [item.value, item]));
