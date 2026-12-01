/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, any>
  export default component
}

// iconfont 的 symbol 脚本是纯副作用 JS，无类型声明
declare module '*.js'

interface ImportMetaEnv {
  /** 后端基础地址（静态资源根与业务接口根由它派生），对应旧 VUE_APP_API_BASE_URL */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
