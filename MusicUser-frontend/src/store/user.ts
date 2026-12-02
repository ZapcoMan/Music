import { defineStore } from 'pinia'
import { readCache, writeCache } from '@/utils/storage'

/**
 * 当前登录用户身份。userId/username/avator 按原键持久化到 sessionStorage，
 * 登录成功后写入，退出时由 TheHeader 的清理逻辑移除。
 *
 * 内部 state 加 _ 前缀：Pinia 不允许 getter 与 state 同名（否则 getter 自引用返回 undefined）。
 */
export const useUserStore = defineStore('user', {
  state: () => ({
    _userId: null as number | string | null, // 用户 id
    _username: null as string | null, // 用户账号
    _avator: null as string | null // 用户头像
  }),
  getters: {
    userId: (state) => (state._userId !== null ? state._userId : readCache('userId', '')),
    username: (state) => (state._username !== null ? state._username : readCache('username', '')),
    avator: (state) => (state._avator !== null ? state._avator : readCache('avator', ''))
  },
  actions: {
    setUserId(v: number | string) {
      this._userId = v
      writeCache('userId', v)
    },
    setUsername(v: string) {
      this._username = v
      writeCache('username', v)
    },
    setAvator(v: string) {
      this._avator = v
      writeCache('avator', v)
    }
  }
})
