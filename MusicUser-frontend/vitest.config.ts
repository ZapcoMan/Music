import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// Vitest 独立配置：测试走自己的 include/alias，不污染 vite.config.ts 的构建配置
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  test: {
    // utils/common.ts 的依赖链会加载 api/http.ts -> router -> createWebHashHistory，
    // 后者访问浏览器全局 location，因此需要 jsdom 而不是纯 node 环境
    environment: 'jsdom',
    include: ['test/unit/specs/**/*.spec.ts']
  }
})
