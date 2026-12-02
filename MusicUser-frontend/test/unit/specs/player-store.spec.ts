/**
 * 播放器 store 的回读语义。
 *
 * 这里锁的是本轮修过的一条真实缺陷：原 getter 用 `if (!state.x)` 判断是否回读
 * sessionStorage，把"未初始化"与"合法的零值"混为一谈 ——
 * listIndex=0（第一首）被历史索引替换、isPlay=false（刚暂停）被恢复成 true、
 * curTime=0 被旧进度覆盖导致进度条停在半路、listOfSongs 清空成 [] 又被旧缓存填回。
 * 现在初值为 null，只有 null 才回读。
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSongStore } from '@/store/song'
import type { Song } from '@/types'

describe('store/song 缓存回读', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    window.sessionStorage.clear()
  })

  it('未初始化（null）时回读 sessionStorage', () => {
    window.sessionStorage.setItem('isPlay', 'true')
    window.sessionStorage.setItem('listIndex', '7')
    const song = useSongStore()
    expect(song.isPlay).toBe(true)
    expect(song.listIndex).toBe(7)
  })

  it('合法的零值不被历史缓存覆盖', () => {
    // 这正是旧写法出问题的场景：缓存里有旧值，而内存里是当前有效的零值
    window.sessionStorage.setItem('listIndex', '7')
    window.sessionStorage.setItem('isPlay', 'true')
    window.sessionStorage.setItem('duration', '123')
    const song = useSongStore()
    song.setListIndex(0)
    song.setIsPlay(false)
    song.setDuration(0)
    expect(song.listIndex).toBe(0)
    expect(song.isPlay).toBe(false)
    expect(song.duration).toBe(0)
  })

  it('显式清空的空列表不会被旧缓存填回', () => {
    window.sessionStorage.setItem('listOfSongs', JSON.stringify([{ id: 1 }]))
    const song = useSongStore()
    song.setListOfSongs([])
    expect(song.listOfSongs).toEqual([])
  })

  it('播放进度不回读旧值，避免进度条一进来就停在半路', () => {
    window.sessionStorage.setItem('curTime', '66')
    const song = useSongStore()
    expect(song.curTime).toBe(0)
    song.setCurTime(12)
    expect(song.curTime).toBe(12)
  })

  it('脏缓存不应让整个 store 初始化抛错', () => {
    window.sessionStorage.setItem('listOfSongs', '{不是合法 JSON')
    const song = useSongStore()
    expect(song.listOfSongs).toEqual([])
  })

  it('setCurTime 这类高频瞬时状态不写缓存', () => {
    const song = useSongStore()
    song.setCurTime(33)
    expect(song.curTime).toBe(33)
    expect(window.sessionStorage.getItem('curTime')).toBeNull()
  })

  it('需要持久化的状态会写缓存', () => {
    const song = useSongStore()
    song.setIsPlay(true)
    song.setListOfSongs([{ id: 9 } as unknown as Song])
    expect(window.sessionStorage.getItem('isPlay')).toBe('true')
    expect(JSON.parse(window.sessionStorage.getItem('listOfSongs') as string)).toEqual([{ id: 9 }])
  })
})
