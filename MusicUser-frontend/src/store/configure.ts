import { defineStore } from 'pinia'
import { readCache, writeCache } from '@/utils/storage'

/**
 * 界面/登录态配置。activeName/showAside/loginIn/isActive 四个字段按原键持久化到
 * sessionStorage。初值统一为 null（未初始化），只有 null 才回读，
 * 0 / false / '' 等合法零值原样保留（原 `if (!x)` 会把 false 误判成未初始化）。
 *
 * 内部 state 加 _ 前缀：Pinia 不允许 getter 与 state 同名（否则 getter 自引用返回 undefined）。
 */
export const useConfigureStore = defineStore('configure', {
  state: () => ({
    _activeName: null as string | null, // 当前选中的菜单名
    _showAside: null as boolean | null, // 是否显示播放中的歌曲列表
    _loginIn: null as boolean | null, // 用户是否已登录
    _isActive: null as boolean | null // 当前歌曲是否已收藏
  }),
  getters: {
    activeName: (state) => (state._activeName !== null ? state._activeName : readCache('activeName', '')),
    showAside: (state) => (state._showAside !== null ? state._showAside : readCache('showAside', false)),
    loginIn: (state) => (state._loginIn !== null ? state._loginIn : readCache('loginIn', false)),
    isActive: (state) => (state._isActive !== null ? state._isActive : readCache('isActive', false))
  },
  actions: {
    setActiveName(v: string) {
      this._activeName = v
      writeCache('activeName', v)
    },
    setShowAside(v: boolean) {
      this._showAside = v
      writeCache('showAside', v)
    },
    setLoginIn(v: boolean) {
      this._loginIn = v
      writeCache('loginIn', v)
    },
    setIsActive(v: boolean) {
      this._isActive = v
      writeCache('isActive', v)
    }
  }
})
