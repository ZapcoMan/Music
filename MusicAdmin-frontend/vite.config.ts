import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 9172,
    host: 'localhost'
  },
  build: {
    // 与旧构建链一致：生产包不带 source map，避免把源码结构发布出去
    sourcemap: false,
    chunkSizeWarningLimit: 1500
  }
})
