import { createPinia } from 'pinia'

/**
 * Pinia 实例统一从这里导出，main.ts 用它注册到 app。
 * HOST / API_HOST 不再放进 store（那只是 api/http 的常量转发，放 store 反而制造两处来源），
 * 需要处直接从 @/api/http import。
 */
export const pinia = createPinia()

export { useConfigureStore } from './configure'
export { useUserStore } from './user'
export { useSongStore } from './song'
