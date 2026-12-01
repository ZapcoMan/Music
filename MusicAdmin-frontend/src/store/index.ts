import { defineStore } from 'pinia'

/**
 * 播放器状态。
 *
 * 原 Vuex store 里还存了 HOST / API_HOST，但它们只是从 api/http 转发的常量，
 * 放进 store 反而制造了两处来源。现在 HOST / API_HOST 直接从 @/api/http import，
 * store 只保留真正的运行时状态。
 */
export const usePlayerStore = defineStore('player', {
  state: () => ({
    isPlay: false,
    url: '',
    id: '' as string | number
  }),
  getters: {
    playing: (state) => state.isPlay
  },
  actions: {
    setIsPlay(v: boolean) {
      this.isPlay = v
    },
    setUrl(v: string) {
      this.url = v
    },
    setId(v: string | number) {
      this.id = v
    }
  }
})
