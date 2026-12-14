import { defineStore } from "pinia";
import { api } from "@/services/api";
import { loadSession, saveSession, clearSession as clearStoredSession } from "@/services/storage";

/** 本项目只面向软件工程一个专业，不再提供专业选择 */
export const FIXED_MAJOR = "软件工程";

/** 当前登录用户：注册 / 登录都由后端接口完成，本地只保存登录会话 */
export const useUserStore = defineStore("user", {
  state: () => ({
    name: "",
    studentId: "",
    major: FIXED_MAJOR,
    token: "",
    loggedIn: false
  }),
  getters: {
    displayName: (state) => state.name || "同学"
  },
  actions: {
    hydrate() {
      const session = loadSession();
      if (session?.token && session?.user?.studentId) {
        this.token = session.token;
        this.studentId = session.user.studentId;
        this.name = session.user.name || "";
        this.major = FIXED_MAJOR;
        this.loggedIn = true;
      }
    },
    async verifySession() {
      if (!this.token) return false;
      const result = await api.me(this.token);
      if (result.error) {
        this.resetSession();
        return false;
      }
      this.name = result.user.name;
      this.studentId = result.user.studentId;
      return true;
    },
    register(payload) {
      return api.register(payload);
    },
    async login({ studentId, password }) {
      const result = await api.login({ studentId, password });
      if (result.error) return result;
      this.token = result.token;
      this.studentId = result.user.studentId;
      this.name = result.user.name;
      this.major = FIXED_MAJOR;
      this.loggedIn = true;
      saveSession({ token: result.token, user: result.user });
      return result;
    },
    async logout() {
      const token = this.token;
      this.resetSession();
      if (token) await api.logout(token);
    },
    resetSession() {
      this.name = "";
      this.studentId = "";
      this.token = "";
      this.major = FIXED_MAJOR;
      this.loggedIn = false;
      clearStoredSession();
    }
  }
});
