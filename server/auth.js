/**
 * 智课图谱 · 账号与登录令牌
 * 用户数据持久化到 server/data/users.json，密码使用 scrypt 加盐哈希保存。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

const TOKEN_SECRET = process.env.ZHIKE_TOKEN_SECRET || "zhike-graph-local-dev-secret";
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const STUDENT_ID_PATTERN = /^\d{7}$/;

/** 默认用户数据文件：server/data/users.json（可用 ZHIKE_USERS_FILE 覆盖） */
export function defaultUsersFile() {
  return process.env.ZHIKE_USERS_FILE || path.join(process.cwd(), "server", "data", "users.json");
}

export function loadUsers(file = defaultUsersFile()) {
  try {
    const raw = fs.readFileSync(file, "utf8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveUsers(users, file = defaultUsersFile()) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(users, null, 2), "utf8");
}

/** 对外返回的用户信息（不包含密码哈希） */
export function publicUser(user) {
  return { name: user.name, studentId: user.studentId, major: user.major || "" };
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password, salt, hash) {
  const candidate = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash || "", "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

/** 注册校验；成功时把用户写入 users 数组 */
export function registerUser(users, payload = {}) {
  const name = String(payload.name ?? "").trim();
  const major = String(payload.major ?? "").trim();
  const studentId = String(payload.studentId ?? "").trim();
  const password = String(payload.password ?? "");
  const confirmPassword = String(payload.confirmPassword ?? "");

  if (!name) return { error: "请输入姓名", user: null };
  if (!major) return { error: "请输入专业", user: null };
  if (major.length > 30) return { error: "专业名称不能超过 30 个字符", user: null };
  if (name.length > 20) return { error: "姓名不能超过 20 个字符", user: null };
  if (!STUDENT_ID_PATTERN.test(studentId)) return { error: "请输入 7 位数字学号", user: null };
  if (!password) return { error: "请输入密码", user: null };
  if (password.length < 6) return { error: "密码长度不能少于 6 位", user: null };
  if (password.length > 64) return { error: "密码长度不能超过 64 位", user: null };
  if (password !== confirmPassword) return { error: "两次输入的密码不一致", user: null };
  if (users.some((item) => item.studentId === studentId)) {
    return { error: "该学号已注册，请直接登录", user: null };
  }

  const { salt, hash } = hashPassword(password);
  users.push({
    name,
    major,
    studentId,
    salt,
    hash,
    createdAt: new Date().toISOString()
  });
  return { error: "", user: publicUser(users[users.length - 1]) };
}

/** 登录校验：学号必须已注册且密码匹配 */
export function loginUser(users, payload = {}) {
  const studentId = String(payload.studentId ?? "").trim();
  const password = String(payload.password ?? "");

  if (!STUDENT_ID_PATTERN.test(studentId)) return { error: "请输入 7 位数字学号", user: null };
  if (!password) return { error: "请输入密码", user: null };

  const user = users.find((item) => item.studentId === studentId);
  if (!user) return { error: "该学号尚未注册，请先注册", user: null };
  if (!verifyPassword(password, user.salt, user.hash)) {
    return { error: "学号或密码错误", user: null };
  }
  return { error: "", user: publicUser(user) };
}

function sign(data) {
  return crypto.createHmac("sha256", TOKEN_SECRET).update(data).digest("base64url");
}

/** 生成登录令牌：payload.signature，payload 中带学号与过期时间 */
export function createToken(user, now = Date.now()) {
  const payload = Buffer.from(
    JSON.stringify({ studentId: user.studentId, exp: now + TOKEN_TTL_MS })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

/** 校验登录令牌；无效或过期返回 null */
export function verifyToken(token, now = Date.now()) {
  if (typeof token !== "string") return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.studentId || !data.exp || data.exp < now) return null;
    return data;
  } catch {
    return null;
  }
}

/** 兼容测试与工具脚本：临时用户文件路径 */
export function temporaryUsersFile(prefix = "zhike-users") {
  return path.join(os.tmpdir(), `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
}
