/** 智课图谱 · 本地存储（登录会话与按学号隔离的学习记录） */
import { clone } from "./utils";

const SESSION_KEY = "zhike_graph_session_v1";
const PROFILE_PREFIX = "zhike_graph_profile_v5";

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* 本地存储不可用时仅当前页面有效 */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* 忽略存储异常 */
  }
}

export function profileKey(studentId, major) {
  return `${PROFILE_PREFIX}:${encodeURIComponent(studentId)}:${encodeURIComponent(major)}`;
}

export function loadProfile(studentId, major) {
  try {
    const raw = localStorage.getItem(profileKey(studentId, major));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveProfile(studentId, major, data) {
  try {
    localStorage.setItem(profileKey(studentId, major), JSON.stringify(clone(data)));
  } catch {
    /* 忽略存储异常 */
  }
}
