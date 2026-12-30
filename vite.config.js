import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // host: true 监听 0.0.0.0（所有网卡），Vite 启动时会同时打印 Local 与 Network 局域网地址
  server: { port: 5178, host: true, hmr: { overlay: false } },
  preview: { port: 5179, host: true },
  // dist/media 体积较大（约 140MB / 2600+ 文件），清空 dist 容易触发安全删除超时，因此构建时不清空（index.html 每次会更新为新哈希资源）
  build: { target: 'es2022', chunkSizeWarningLimit: 2000, emptyOutDir: false },
});
