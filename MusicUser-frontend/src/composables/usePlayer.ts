import { useRoute } from 'vue-router'
import { useSongStore } from '@/store/song'
import { useConfigureStore } from '@/store/configure'
import { useUserStore } from '@/store/user'
import { HOST } from '@/api/http'
import { likeSongOfName, getCollectOfUserId, recordSearchHistory } from '@/api'
import { parseLyric } from '@/utils/lyric'
import { replaceLName, replaceFName, notify, errorMessage } from '@/utils/common'

/**
 * 原 mixins/index.js 里依赖 store 的播放/搜索逻辑。
 * Vue 3 没有 mixin，改为显式引入的 composable：需要的地方调用 usePlayer() 取 toplay/getSong。
 */
export function usePlayer() {
  const route = useRoute()
  const songStore = useSongStore()
  const configureStore = useConfigureStore()
  const userStore = useUserStore()

  /** 播放：写入当前曲目信息，并（登录时）核对是否已收藏 */
  function toplay(id: number | string, url: string, pic: string, index: number, name: string, lyric: string) {
    songStore.setId(id)
    songStore.setUrl(HOST + url)
    songStore.setPicUrl(HOST + pic)
    songStore.setListIndex(index)
    songStore.setTitle(replaceFName(name))
    songStore.setArtist(replaceLName(name))
    songStore.setLyric(parseLyric(lyric))
    configureStore.setIsActive(false)
    if (configureStore.loginIn) {
      getCollectOfUserId().then((res) => {
        // 收藏数组现随 R 一起返回
        for (const item of res.data || []) {
          if (item.songId == id) {
            configureStore.setIsActive(true)
            break
          }
        }
      })
    }
  }

  /** 按路由 keywords 搜索歌曲并写入列表，同时记录搜索历史 */
  function getSong() {
    const keywords = route.query.keywords as string | undefined
    if (!keywords) {
      songStore.setListOfSongs([])
      notify('您输入的内容为空', 'warning')
    } else {
      likeSongOfName(keywords)
        .then((res) => {
          const list = res.data || []
          if (!list.length) {
            songStore.setListOfSongs([])
            notify('系统暂无符合条件的歌曲', 'warning')
          } else {
            songStore.setListOfSongs(list)
          }
        })
        .catch((err) => {
          console.error(err)
          notify(errorMessage(err), 'error')
        })

      // 记录搜索历史
      if (userStore.userId) {
        recordSearchHistory({
          userId: userStore.userId,
          keywords,
          searchType: 0 // 0表示歌曲搜索
        }).catch((err) => {
          console.error('记录搜索历史失败:', err)
        })
      }
    }
  }

  return { toplay, getSong }
}
