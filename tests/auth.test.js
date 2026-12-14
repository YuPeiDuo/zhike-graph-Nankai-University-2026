import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  registerUser,
  loginUser,
  createToken,
  verifyToken,
  hashPassword,
  verifyPassword,
  loadUsers,
  saveUsers
} from "../server/auth.js";

const VALID = {
  name: "张三",
  major: "软件工程",
  studentId: "2024123",
  password: "123456",
  confirmPassword: "123456"
};

const tempFiles = [];

function tempFile() {
  const file = path.join(
    os.tmpdir(),
    `zhike-users-${Date.now()}-${Math.random().toString(16).slice(2)}.json`
  );
  tempFiles.push(file);
  return file;
}

afterEach(() => {
  tempFiles.splice(0).forEach((file) => {
    try {
      fs.rmSync(file, { force: true });
    } catch {
      /* 忽略清理异常 */
    }
  });
});

describe("注册校验", () => {
  it("拒绝空姓名、空专业、非法学号、过短密码与两次密码不一致", () => {
    const users = [];
    expect(registerUser(users, { ...VALID, name: " " }).error).toContain("姓名");
    expect(registerUser(users, { ...VALID, major: " " }).error).toContain("专业");
    expect(registerUser(users, { ...VALID, studentId: "123" }).error).toContain("学号");
    expect(registerUser(users, { ...VALID, studentId: "abcdefg" }).error).toContain("学号");
    expect(registerUser(users, { ...VALID, studentId: "2024081202" }).error).toContain("学号");
    expect(registerUser(users, { ...VALID, password: "123", confirmPassword: "123" }).error).toContain("6");
    expect(registerUser(users, { ...VALID, password: "123456", confirmPassword: "654321" }).error).toContain(
      "不一致"
    );
    expect(users).toHaveLength(0);
  });

  it("注册成功只返回公开信息，并保存密码哈希", () => {
    const users = [];
    const result = registerUser(users, VALID);
    expect(result.error).toBe("");
    expect(result.user).toEqual({ name: "张三", studentId: "2024123", major: "软件工程" });
    expect(users).toHaveLength(1);
    expect(users[0].salt).toBeTruthy();
    expect(users[0].hash).toBeTruthy();
    expect(users[0].password).toBeUndefined();
    expect(result.user.hash).toBeUndefined();
  });

  it("重复学号不能再次注册", () => {
    const users = [];
    registerUser(users, VALID);
    const duplicate = registerUser(users, { ...VALID, name: "李四" });
    expect(duplicate.error).toContain("已注册");
    expect(users).toHaveLength(1);
  });
});

describe("登录校验", () => {
  it("未注册学号提示先注册", () => {
    const result = loginUser([], { studentId: "2024123", password: "123456" });
    expect(result.error).toContain("尚未注册");
    expect(result.user).toBeNull();
  });

  it("密码错误不能登录", () => {
    const users = [];
    registerUser(users, VALID);
    const result = loginUser(users, { studentId: VALID.studentId, password: "000000" });
    expect(result.error).toContain("密码");
    expect(result.user).toBeNull();
  });

  it("注册后使用正确学号和密码可以登录", () => {
    const users = [];
    registerUser(users, VALID);
    const result = loginUser(users, { studentId: VALID.studentId, password: VALID.password });
    expect(result.error).toBe("");
    expect(result.user).toEqual({ name: "张三", studentId: "2024123", major: "软件工程" });
  });
});

describe("登录令牌", () => {
  it("令牌可校验，过期或篡改后失效", () => {
    const now = 1_700_000_000_000;
    const token = createToken({ studentId: "2024123" }, now);
    expect(verifyToken(token, now)?.studentId).toBe("2024123");
    expect(verifyToken(token, now)).toBeTruthy();
    expect(verifyToken(token, now + 8 * 24 * 60 * 60 * 1000)).toBeNull();
    expect(verifyToken(`${token}x`, now)).toBeNull();
    expect(verifyToken("", now)).toBeNull();
  });
});

describe("密码哈希", () => {
  it("同一密码加盐后哈希不同，但都能校验通过", () => {
    const a = hashPassword("123456");
    const b = hashPassword("123456");
    expect(a.hash).not.toBe(b.hash);
    expect(verifyPassword("123456", a.salt, a.hash)).toBe(true);
    expect(verifyPassword("123456", b.salt, b.hash)).toBe(true);
    expect(verifyPassword("654321", a.salt, a.hash)).toBe(false);
  });
});

describe("用户数据文件", () => {
  it("可以写入并重新读取用户列表", () => {
    const file = tempFile();
    expect(loadUsers(file)).toEqual([]);
    const users = [];
    registerUser(users, VALID);
    saveUsers(users, file);
    expect(loadUsers(file)).toHaveLength(1);
    expect(loadUsers(file)[0].studentId).toBe(VALID.studentId);
  });
});
