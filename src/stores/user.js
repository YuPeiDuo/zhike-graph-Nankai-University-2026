import { defineStore } from 'pinia';
import { loadUser, saveUser } from '@/services/storage';

/** 当前登录用户与专业选择 */
export const useUserStore = defineStore('user', {
  state: () => ({
    name: '林知远',
    studentId: '2024081201',
    major: '软件工程',
    loggedIn: false
  }),
  getters: {
    displayName: (state) => `${state.name} · ${state.major}`
  },
  actions: {
    hydrate() {
      const saved = loadUser();
      if (saved && saved.loggedIn) Object.assign(this, saved);
    },
    login({ studentId, major }) {
      this.studentId = studentId;
      this.major = major;
      this.name = studentId === '2024081201' ? '林知远' : '演示学生';
      this.loggedIn = true;
      saveUser(this.$state);
    },
    logout() {
      this.loggedIn = false;
      saveUser(this.$state);
    },
    persist() {
      saveUser(this.$state);
    }
  }
});
