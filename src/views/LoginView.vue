<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { Network } from "lucide-vue-next";
import { useUserStore } from "@/stores/user";
import { useCourseStore } from "@/stores/courses";
import { useTaskStore } from "@/stores/tasks";
import { useUiStore } from "@/stores/ui";
import { useToast } from "@/composables/useToast";

const router = useRouter();
const user = useUserStore();
const courseStore = useCourseStore();
const taskStore = useTaskStore();
const ui = useUiStore();
const { showToast } = useToast();

const form = reactive({ studentId: "2024081201", password: "123456", major: "软件工程" });
const errors = reactive({ studentId: "", password: "" });
const submitting = ref(false);

function validate() {
  errors.studentId = "";
  errors.password = "";
  if (!/^\d{8,12}$/.test(form.studentId.trim())) {
    errors.studentId = "请输入 8-12 位数字学号";
  }
  if (form.password !== "123456") {
    errors.password = "演示密码为 123456";
  }
  return !errors.studentId && !errors.password;
}

function submit() {
  if (!validate()) {
    showToast("请检查登录信息后重试", "warn");
    return;
  }
  submitting.value = true;
  user.login({ studentId: form.studentId.trim(), major: form.major });
  courseStore.loadForProfile();
  taskStore.loadForProfile();
  ui.resetForMajor(form.major);
  showToast(`欢迎回来，${user.name}（${user.major}）`, "success");
  router.push({ name: "search" });
  submitting.value = false;
}
</script>

<template>
  <div
    class="min-h-screen -m-0 flex items-center justify-center bg-slate-900 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-4"
  >
    <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
      <div class="bg-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-7 text-white">
        <div class="flex items-center gap-3 mb-2">
          <div class="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Network class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold tracking-tight">智课图谱</h1>
            <p class="text-xs text-blue-100">有向课程知识图谱与学习路径管理系统</p>
          </div>
        </div>
      </div>
      <form class="p-6 space-y-4" novalidate @submit.prevent="submit">
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="login-student-id">学号</label>
          <input
            id="login-student-id"
            v-model="form.studentId"
            type="text"
            required
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="errors.studentId ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="errors.studentId" class="mt-1 text-[11px] text-rose-600">{{ errors.studentId }}</p>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="login-password">密码</label>
          <input
            id="login-password"
            v-model="form.password"
            type="password"
            required
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="errors.password ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="errors.password" class="mt-1 text-[11px] text-rose-600">{{ errors.password }}</p>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="login-major">所属专业</label>
          <select
            id="login-major"
            v-model="form.major"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="软件工程">软件工程</option>
            <option value="人工智能">人工智能</option>
            <option value="计算机科学与技术">计算机科学与技术</option>
          </select>
        </div>
        <button
          type="submit"
          :disabled="submitting"
          class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm transition shadow-sm"
        >
          登录系统
        </button>
        <p class="text-center text-xs text-slate-400">
          演示账号已预填；演示密码为 123456，请勿输入真实教务密码
        </p>
      </form>
    </div>
  </div>
</template>
