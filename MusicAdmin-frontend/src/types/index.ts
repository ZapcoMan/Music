/**
 * 与后端契约对齐的响应类型定义。
 *
 * 后端统一返回体 R<T>：{ success, code, message, data }，
 * code === 20000 表示成功，业务失败时仍是 HTTP 200 + success=false。
 * 这里的字段与后端 com.shanzhu.music.common.R 一致。
 */

export interface R<T = unknown> {
  success: boolean
  code: number
  message: string
  data: T
}

/** PageHelper 分页结果（前端只消费 list 与 total） */
export interface PageResult<T> {
  list: T[]
  total: number
}

/** 登录成功载荷 */
export interface LoginResult {
  token: string
}

export interface Consumer {
  id: number
  username: string
  sex: number | string
  phoneNum: string
  email: string
  birth: string
  introduction: string
  location: string
  avator: string
  /** 评论页动态追加的作者名 */
  name?: string
}

export interface Singer {
  id: number
  name: string
  sex: number | string
  birth: string
  location: string
  introduction: string
  pic: string
}

export interface Song {
  id: number
  singerId: number
  name: string
  introduction: string
  pic: string
  lyric: string
  url: string
  tags?: string
}

export interface SongList {
  id: number
  title: string
  introduction: string
  style: string
  pic: string
}

export interface Comment {
  id: number
  userId: number
  type: number
  songId?: number
  songListId?: number
  content: string
  up: number
  /** 评论页动态追加的作者名 */
  name?: string
}

/** 收藏关联记录（歌单歌曲 / 用户收藏通用：songId + 歌曲信息） */
export interface ListSongRow {
  songId: number
}

/** 统计概览（SQL 侧聚合，label 为分组原值、total 为计数） */
export interface StatisticsGroup {
  label: string
  total: number
}

export interface StatisticsOverview {
  consumerTotal: number
  songTotal: number
  singerTotal: number
  songListTotal: number
  consumerSex: StatisticsGroup[]
  singerSex: StatisticsGroup[]
  singerLocation: StatisticsGroup[]
  songListStyle: StatisticsGroup[]
}

// ---- 写接口的请求载荷 ----

export interface LoginPayload {
  name: string
  password: string
}

export interface SingerPayload {
  name: string
  sex: number | string
  birth: string
  location: string
  introduction: string
}

export interface ConsumerPayload {
  username?: string
  password?: string
  sex?: number | string
  phoneNum?: string
  email?: string
  birth?: string
  introduction?: string
  location?: string
}
