/** 与本地 Node 后端通信的轻量封装 */
export async function request(path, { method = "GET", body, token } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }
    if (!response.ok) {
      return { error: data.error || `请求失败（${response.status}）` };
    }
    return { ...data, error: "" };
  } catch {
    return { error: "无法连接后端服务，请确认开发服务器或后端服务已启动" };
  }
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  me: (token) => request("/api/auth/me", { token }),
  logout: (token) => request("/api/auth/logout", { method: "POST", token }),
  loadProfile: (token) => request("/api/profile", { token }),
  saveProfile: (token, profile) => request("/api/profile", { method: "PUT", body: profile, token })
};
