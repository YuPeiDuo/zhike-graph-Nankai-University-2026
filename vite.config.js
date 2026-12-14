import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { handleApi } from "./server/api.js";

// 开发 / 预览服务器内直接挂载认证接口，命令行只需启动 Vite 即可拥有后端
function authApiPlugin() {
  const attach = (server) => {
    server.middlewares.use((req, res, next) => {
      if (!req.url || !req.url.startsWith("/api/")) return next();
      handleApi(req, res).catch((error) => {
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ error: "服务器内部错误" }));
        }
        console.error("[api]", error);
      });
    });
  };
  return {
    name: "zhike-auth-api",
    configureServer(server) {
      attach(server);
    },
    configurePreviewServer(server) {
      attach(server);
    }
  };
}

// 智课图谱 · Vite 配置
export default defineConfig({
  plugins: [vue(), authApiPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: false,
    watch: {
      // 忽略编辑器写入文件时产生的临时目录，避免文件监听因占用报 EBUSY 而崩溃
      ignored: ["**/.git/**", "**/node_modules/**", "**/.*.tmpdir/**", "**/*.tmp"]
    }
  },
  preview: {
    host: "127.0.0.1",
    port: 4173
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    chunkSizeWarningLimit: 900
  }
});
