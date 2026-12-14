/**
 * 智课图谱 · 用户学习档案（按学号保存课程、备注与任务）
 * 数据文件：server/data/profiles.json（可用 ZHIKE_PROFILES_FILE 覆盖）
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function defaultProfilesFile() {
  return process.env.ZHIKE_PROFILES_FILE || path.join(process.cwd(), "server", "data", "profiles.json");
}

export function emptyProfile() {
  return { courses: [], notes: {}, tasks: [] };
}

export function loadProfiles(file = defaultProfilesFile()) {
  try {
    const raw = fs.readFileSync(file, "utf8");
    const data = JSON.parse(raw);
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

export function saveProfiles(profiles, file = defaultProfilesFile()) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(profiles, null, 2), "utf8");
}

/** 只保留约定字段，避免把无关数据写入档案 */
export function sanitizeProfile(raw) {
  const courses = Array.isArray(raw?.courses) ? raw.courses : [];
  const notes = raw?.notes && typeof raw.notes === "object" && !Array.isArray(raw.notes) ? raw.notes : {};
  const tasks = Array.isArray(raw?.tasks) ? raw.tasks : [];
  return { courses, notes, tasks };
}

export function temporaryProfilesFile(prefix = "zhike-profiles") {
  return path.join(os.tmpdir(), `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
}
