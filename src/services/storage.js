/** 智课图谱 · 本地存储（登录状态与按学号/专业隔离的学习记录） */
import { clone } from './utils';

const USER_KEY = 'zhike_graph_user_v1';
const PROFILE_PREFIX = 'zhike_graph_profile_v1';

export function loadUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUser(user) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* 本地存储不可用时仅当前页面有效 */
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
