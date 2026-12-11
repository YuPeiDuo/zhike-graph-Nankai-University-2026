import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// 智课图谱 · Vite 配置
export default defineConfig({
  plugins: [vue()],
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
