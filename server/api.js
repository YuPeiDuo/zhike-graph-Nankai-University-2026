/**
 * 智课图谱 · 认证接口
 * 既作为 Vite 开发/预览服务器的中间件，也可被独立服务器 server/index.mjs 复用。
 */
import { defaultProfilesFile } from "./profile.js";
import { emptyProfile, loadProfiles, saveProfiles, sanitizeProfile } from "./profile.js";
import {
  loadUsers,
  saveUsers,
  registerUser,
  loginUser,
  createToken,
  verifyToken,
  publicUser,
  defaultUsersFile
} from "./auth.js";

const MAX_BODY_BYTES = 4 * 1024 * 1024;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    let tooLarge = false;
    req.on("data", (chunk) => {
      if (tooLarge) return;
      raw += chunk;
      if (raw.length > MAX_BODY_BYTES) {
        tooLarge = true;
        raw = "";
      }
    });
    req.on("end", () => {
      if (tooLarge) return resolve(null);
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve(null);
      }
    });
    req.on("error", () => resolve(null));
  });
}

function usersFile() {
  return process.env.ZHIKE_USERS_FILE || defaultUsersFile();
}

function profileFile() {
  return process.env.ZHIKE_PROFILES_FILE || defaultProfilesFile();
}

function readToken(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

/** 处理 /api/** 请求；调用方负责在请求结束后不做额外处理 */
export async function handleApi(req, res) {
  const url = new URL(req.url || "/", "http://localhost");
  const pathname = url.pathname;

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.end();
    return;
  }

  if (req.method === "POST" && pathname === "/api/auth/register") {
    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { error: "请求格式错误" });
      return;
    }
    const users = loadUsers(usersFile());
    const result = registerUser(users, body);
    if (result.error) {
      sendJson(res, 400, { error: result.error });
      return;
    }
    saveUsers(users, usersFile());
    sendJson(res, 201, { user: result.user });
    return;
  }

  if (req.method === "POST" && pathname === "/api/auth/login") {
    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { error: "请求格式错误" });
      return;
    }
    const users = loadUsers(usersFile());
    const result = loginUser(users, body);
    if (result.error) {
      sendJson(res, 401, { error: result.error });
      return;
    }
    sendJson(res, 200, { token: createToken(result.user), user: result.user });
    return;
  }

  if (req.method === "GET" && pathname === "/api/auth/me") {
    const payload = verifyToken(readToken(req));
    if (!payload) {
      sendJson(res, 401, { error: "登录已失效，请重新登录" });
      return;
    }
    const user = loadUsers(usersFile()).find((item) => item.studentId === payload.studentId);
    if (!user) {
      sendJson(res, 401, { error: "账号不存在，请重新注册或登录" });
      return;
    }
    sendJson(res, 200, { user: publicUser(user) });
    return;
  }

  if (req.method === "GET" && pathname === "/api/profile") {
    const payload = verifyToken(readToken(req));
    if (!payload) {
      sendJson(res, 401, { error: "登录已失效，请重新登录" });
      return;
    }
    const profiles = loadProfiles(profileFile());
    sendJson(res, 200, { profile: profiles[payload.studentId] || emptyProfile() });
    return;
  }

  if (req.method === "PUT" && pathname === "/api/profile") {
    const payload = verifyToken(readToken(req));
    if (!payload) {
      sendJson(res, 401, { error: "登录已失效，请重新登录" });
      return;
    }
    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { error: "请求格式错误" });
      return;
    }
    const profiles = loadProfiles(profileFile());
    profiles[payload.studentId] = sanitizeProfile(body);
    saveProfiles(profiles, profileFile());
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "POST" && pathname === "/api/auth/logout") {
    // 无状态令牌：前端清除本地会话即可
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname === "/api/auth/register" || pathname === "/api/auth/login" || pathname === "/api/auth/me") {
    sendJson(res, 405, { error: "请求方法不允许" });
    return;
  }

  sendJson(res, 404, { error: "接口不存在" });
}
