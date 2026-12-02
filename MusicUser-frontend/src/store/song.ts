import { defineStore } from 'pinia'
import { readCache, writeCache } from '@/utils/storage'
import type { LyricLine } from '@/utils/lyric'
import type { Song, TempAlbum } from '@/types'

/**
 * 播放状态。
 *
 * 注意：Pinia 不允许 getter 与 state 同名（同名 getter 读到的其实是 store 自身，
 * 会自引用返回 undefined）。这里沿用原 Vuex「state 存 null、getter 兜底回读」的语义，
 * 把内部 state 字段统一加 _ 前缀，公开的 getter / action 保持原名，
 * 组件侧的 `songStore.isPlay` / `songStore.setIsPlay(v)` 用法不变。
 *
 * 修正要点：
 * 1. 原 getter 一律写成 if (!state.x) 就回读 sessionStorage，把"未初始化"与
 *    "合法的零值"混为一谈：listIndex=0（第一首）被历史索引替换导致上下首跳错歌，
 *    isPlay=false（刚暂停）被恢复成旧的 true，curTime=0 被旧进度覆盖使进度条停在半路，
 *    listOfSongs 显式清空为 [] 后又被旧缓存填回（搜索无结果时残留上一次列表）。
 *    现在初值为 null，只有 null 才回读。
 * 2. 原 mutation 每次都全量 JSON.stringify；setCurTime 由 timeupdate 高频触发，
 *    等于每秒序列化整个歌单，而进度并不需要跨刷新恢复。现只持久化列表与曲目信息。
 * 3. JSON.parse 加保护，脏数据不再让初始化抛错。
 */
export const useSongStore = defineStore('song', {
  state: () => ({
    // 内部 state 统一 _ 前缀；初值为 null 表示"尚未初始化"，
    // 只有 null 才回读 sessionStorage，0 / false / '' 等合法零值原样保留
    _listOfSongs: null as Song[] | null, // 当前歌曲列表
    _isPlay: null as boolean | null, // 是否播放中
    _url: '', // 歌曲地址
    _id: null as number | string | null, // 歌曲id
    _playButtonUrl: null as string | null, // 播放状态的图标
    _duration: null as number | null, // 音乐时长
    _curTime: null as number | null, // 当前音乐的播放位置（瞬时状态，不持久化）
    _changeTime: null as number | null, // 指定播放时刻（瞬时状态，不持久化）
    _title: null as string | null, // 歌名
    _artist: null as string | null, // 歌手名
    _picUrl: null as string | null, // 歌曲图片
    _autoNext: null as boolean | null, // 用于自动触发播放下一首
    _lyric: null as LyricLine[] | null, // 未处理的歌词数据
    _tempList: null as TempAlbum | null, // 单个歌单信息或歌手信息
    _listIndex: null as number | null, // 当前歌曲在歌单中的位置
    _volume: null as number | null // 音量
  }),
  getters: {
    // 只在确实未初始化（null）时回读；0 / false / '' 是有效状态，不再被历史值覆盖。
    listOfSongs: (state) =>
      state._listOfSongs !== null ? state._listOfSongs : readCache<Song[]>('listOfSongs', []),
    isPlay: (state) => (state._isPlay !== null ? state._isPlay : readCache<boolean>('isPlay', false)),
    url: (state) => state._url,
    id: (state) => (state._id !== null ? state._id : readCache<number | string>('id', '')),
    playButtonUrl: (state) =>
      state._playButtonUrl !== null ? state._playButtonUrl : readCache<string>('playButtonUrl', '#icon-bofang'),
    duration: (state) => (state._duration !== null ? state._duration : readCache<number>('duration', 0)),
    // 播放进度是高频瞬时状态：不回读旧值，否则进度条一进来就停在半路
    curTime: (state) => (state._curTime !== null ? state._curTime : 0),
    changeTime: (state) => (state._changeTime !== null ? state._changeTime : 0),
    title: (state) => (state._title !== null ? state._title : readCache<string>('title', '')),
    artist: (state) => (state._artist !== null ? state._artist : readCache<string>('artist', '')),
    picUrl: (state) => (state._picUrl !== null ? state._picUrl : readCache<string>('picUrl', '')),
    autoNext: (state) => (state._autoNext !== null ? state._autoNext : readCache<boolean>('autoNext', true)),
    lyric: (state) => (state._lyric !== null ? state._lyric : readCache<LyricLine[]>('lyric', [])),
    tempList: (state) => (state._tempList !== null ? state._tempList : readCache<TempAlbum>('tempList', {})),
    listIndex: (state) => (state._listIndex !== null ? state._listIndex : readCache<number>('listIndex', -1)),
    volume: (state) => (state._volume !== null ? state._volume : readCache<number>('volume', 50))
  },
  actions: {
    setListOfSongs(listOfSongs: Song[]) {
      this._listOfSongs = listOfSongs
      writeCache('listOfSongs', listOfSongs)
    },
    setIsPlay(isPlay: boolean) {
      this._isPlay = isPlay
      writeCache('isPlay', isPlay)
    },
    setUrl(url: string) {
      this._url = url
      writeCache('url', url)
    },
    setId(id: number | string) {
      this._id = id
      writeCache('id', id)
    },
    setPlayButtonUrl(playButtonUrl: string) {
      this._playButtonUrl = playButtonUrl
      writeCache('playButtonUrl', playButtonUrl)
    },
    setDuration(duration: number) {
      this._duration = duration
      writeCache('duration', duration)
    },
    // 播放进度只存内存：避免 timeupdate 高频序列化整个歌单
    setCurTime(curTime: number) {
      this._curTime = curTime
    },
    setChangeTime(changeTime: number) {
      this._changeTime = changeTime
    },
    setTitle(title: string) {
      this._title = title
      writeCache('title', title)
    },
    setArtist(artist: string) {
      this._artist = artist
      writeCache('artist', artist)
    },
    setPicUrl(picUrl: string) {
      this._picUrl = picUrl
      writeCache('picUrl', picUrl)
    },
    setAutoNext(autoNext: boolean) {
      this._autoNext = autoNext
      writeCache('autoNext', autoNext)
    },
    setLyric(lyric: LyricLine[]) {
      this._lyric = lyric
      writeCache('lyric', lyric)
    },
    setTempList(tempList: TempAlbum) {
      this._tempList = tempList
      writeCache('tempList', tempList)
    },
    setListIndex(listIndex: number) {
      this._listIndex = listIndex
      writeCache('listIndex', listIndex)
    },
    setVolume(volume: number) {
      this._volume = volume
      writeCache('volume', volume)
    }
  }
})
