import { defineStore } from "pinia";
import { api } from "@/services/api";
import { loadSession, saveSession, clearSession as clearStoredSession } from "@/services/storage";

/** 当前登录用户：注册 / 登录由后端接口完成，专业在注册时填写 */
export const useUserStore = defineStore("user", {
  state: () => ({
    name: "",
    studentId: "",
    major: "",
    token: "",
    loggedIn: false
  }),
  getters: {
    displayName: (state) => (state.name ? `${state.name} · ${state.major || "未填写专业"}` : "同学")
  },
  actions: {
    hydrate() {
      const session = loadSession();
      if (session?.token && session?.user?.studentId) {
        this.token = session.token;
        this.studentId = session.user.studentId;
        this.name = session.user.name || "";
        this.major = session.user.major || "";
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
      this.major = result.user.major || "";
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
      this.major = result.user.major || "";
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
      this.major = "";
      this.token = "";
      this.loggedIn = false;
      clearStoredSession();
    }
  }
});
