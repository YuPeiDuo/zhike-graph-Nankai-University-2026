<script setup>
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Network, UserPlus, LogIn, KeyRound } from "lucide-vue-next";
import { useUserStore } from "@/stores/user";
import { useCourseStore } from "@/stores/courses";
import { useUiStore } from "@/stores/ui";
import { useToast } from "@/composables/useToast";

const route = useRoute();
const router = useRouter();
const user = useUserStore();
const courseStore = useCourseStore();
const ui = useUiStore();
const { showToast } = useToast();

const mode = ref("login");
const submitting = ref(false);
const serverError = ref("");

const loginForm = reactive({ studentId: "", password: "" });
const loginErrors = reactive({ studentId: "", password: "" });

const registerForm = reactive({
  name: "",
  major: "",
  studentId: "",
  password: "",
  confirmPassword: ""
});
const registerErrors = reactive({
  name: "",
  major: "",
  studentId: "",
  password: "",
  confirmPassword: ""
});

function clearErrors() {
  serverError.value = "";
  Object.keys(loginErrors).forEach((key) => (loginErrors[key] = ""));
  Object.keys(registerErrors).forEach((key) => (registerErrors[key] = ""));
}

function switchMode(next) {
  clearErrors();
  mode.value = next;
}

function validateLogin() {
  clearErrors();
  if (!/^\d{7}$/.test(loginForm.studentId.trim())) {
    loginErrors.studentId = "请输入 7 位数字学号";
  }
  if (!loginForm.password) {
    loginErrors.password = "请输入密码";
  }
  return !loginErrors.studentId && !loginErrors.password;
}

function validateRegister() {
  clearErrors();
  if (!registerForm.name.trim()) {
    registerErrors.name = "请输入姓名";
  } else if (registerForm.name.trim().length > 20) {
    registerErrors.name = "姓名不能超过 20 个字符";
  }
  if (!registerForm.major.trim()) {
    registerErrors.major = "请输入专业";
  } else if (registerForm.major.trim().length > 30) {
    registerErrors.major = "专业名称不能超过 30 个字符";
  }
  if (!/^\d{7}$/.test(registerForm.studentId.trim())) {
    registerErrors.studentId = "请输入 7 位数字学号";
  }
  if (registerForm.password.length < 6) {
    registerErrors.password = "密码长度不能少于 6 位";
  }
  if (!registerForm.confirmPassword) {
    registerErrors.confirmPassword = "请再次输入密码";
  } else if (registerForm.password !== registerForm.confirmPassword) {
    registerErrors.confirmPassword = "两次输入的密码不一致";
  }
  return !Object.values(registerErrors).some(Boolean);
}

async function submitLogin() {
  if (!validateLogin()) return;
  submitting.value = true;
  const result = await user.login({
    studentId: loginForm.studentId.trim(),
    password: loginForm.password
  });
  submitting.value = false;
  if (result.error) {
    serverError.value = result.error;
    return;
  }
  await courseStore.loadFromServer();
  ui.resetAll();
  showToast(`欢迎回来，${user.name}`, "success");
  const redirect = typeof route.query.redirect === "string" ? route.query.redirect : "";
  router.push(redirect || { name: "search" });
}

async function submitRegister() {
  if (!validateRegister()) return;
  submitting.value = true;
  const result = await user.register({
    name: registerForm.name.trim(),
    major: registerForm.major.trim(),
    studentId: registerForm.studentId.trim(),
    password: registerForm.password,
    confirmPassword: registerForm.confirmPassword
  });
  submitting.value = false;
  if (result.error) {
    serverError.value = result.error;
    return;
  }
  const registeredId = registerForm.studentId.trim();
  showToast("注册成功，请使用学号和密码登录", "success");
  loginForm.studentId = registeredId;
  loginForm.password = "";
  registerForm.name = "";
  registerForm.major = "";
  registerForm.studentId = "";
  registerForm.password = "";
  registerForm.confirmPassword = "";
  clearErrors();
  mode.value = "login";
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

      <div class="px-6 pt-5">
        <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
          <button
            class="py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            :class="
              mode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            "
            @click="switchMode('login')"
          >
            <LogIn class="w-3.5 h-3.5" />
            登录
          </button>
          <button
            class="py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            :class="
              mode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            "
            @click="switchMode('register')"
          >
            <UserPlus class="w-3.5 h-3.5" />
            注册
          </button>
        </div>
      </div>

      <form v-if="mode === 'login'" class="p-6 space-y-4" novalidate @submit.prevent="submitLogin">
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="login-student-id">学号</label>
          <input
            id="login-student-id"
            v-model="loginForm.studentId"
            type="text"
            required
            placeholder="请输入注册时使用的学号"
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="loginErrors.studentId ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="loginErrors.studentId" class="mt-1 text-[11px] text-rose-600">
            {{ loginErrors.studentId }}
          </p>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="login-password">密码</label>
          <input
            id="login-password"
            v-model="loginForm.password"
            type="password"
            required
            placeholder="请输入密码"
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="loginErrors.password ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="loginErrors.password" class="mt-1 text-[11px] text-rose-600">
            {{ loginErrors.password }}
          </p>
        </div>

        <p
          v-if="serverError"
          class="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
        >
          {{ serverError }}
        </p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm transition shadow-sm"
        >
          {{ submitting ? "登录中..." : "登录系统" }}
        </button>
        <p class="text-center text-xs text-slate-400">
          还没有账号？
          <button type="button" class="text-blue-600 hover:underline" @click="switchMode('register')">
            立即注册
          </button>
          <br />
          注册成功后使用学号和密码登录
        </p>
      </form>

      <form v-else class="p-6 space-y-4" novalidate @submit.prevent="submitRegister">
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="register-name">姓名</label>
          <input
            id="register-name"
            v-model="registerForm.name"
            type="text"
            required
            placeholder="请输入真实姓名"
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="registerErrors.name ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="registerErrors.name" class="mt-1 text-[11px] text-rose-600">
            {{ registerErrors.name }}
          </p>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="register-major">专业</label>
          <input
            id="register-major"
            v-model="registerForm.major"
            type="text"
            required
            placeholder="请输入专业，例如：软件工程"
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="registerErrors.major ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="registerErrors.major" class="mt-1 text-[11px] text-rose-600">
            {{ registerErrors.major }}
          </p>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="register-student-id">学号</label>
          <input
            id="register-student-id"
            v-model="registerForm.studentId"
            type="text"
            required
            placeholder="7 位数字学号"
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="registerErrors.studentId ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="registerErrors.studentId" class="mt-1 text-[11px] text-rose-600">
            {{ registerErrors.studentId }}
          </p>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="register-password">密码</label>
          <input
            id="register-password"
            v-model="registerForm.password"
            type="password"
            required
            placeholder="至少 6 位"
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="registerErrors.password ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="registerErrors.password" class="mt-1 text-[11px] text-rose-600">
            {{ registerErrors.password }}
          </p>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1" for="register-confirm-password"
            >确认密码</label
          >
          <input
            id="register-confirm-password"
            v-model="registerForm.confirmPassword"
            type="password"
            required
            placeholder="再次输入密码"
            class="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="registerErrors.confirmPassword ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200'"
          />
          <p v-if="registerErrors.confirmPassword" class="mt-1 text-[11px] text-rose-600">
            {{ registerErrors.confirmPassword }}
          </p>
        </div>

        <p
          v-if="serverError"
          class="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
        >
          {{ serverError }}
        </p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm transition shadow-sm"
        >
          {{ submitting ? "注册中..." : "注册账号" }}
        </button>
        <p class="text-center text-xs text-slate-400 flex items-center justify-center gap-1">
          <KeyRound class="w-3 h-3" />
          密码会加盐哈希后保存到服务端，注册后才能登录
        </p>
      </form>
    </div>
  </div>
</template>
