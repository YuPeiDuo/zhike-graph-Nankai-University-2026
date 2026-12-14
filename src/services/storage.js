/** 智课图谱 · 登录会话的本地缓存（学习档案保存在服务端） */

const SESSION_KEY = "zhike_graph_session_v1";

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
