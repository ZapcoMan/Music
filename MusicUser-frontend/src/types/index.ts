/**
 * 与后端契约对齐的响应类型定义。
 *
 * 后端统一返回体 R<T>：{ success, code, message, data }，
 * code === 20000 表示成功，业务失败时仍是 HTTP 200 + success=false。
 * 字段与后端 com.shanzhu.music.common.R 一致。
 */

export interface R<T = unknown> {
  success: boolean
  code: number
  message: string
  data: T
}

/** 登录成功载荷（对应 ConsumerLoginVo：userMsg 是完整 Consumer + token） */
export interface LoginResult {
  token: string
  userMsg: Consumer
  expiresIn?: number
}

/** 前台用户（/consumers/profile 返回的完整资料，登录的 userMsg 也是它） */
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
}

/** 用户公开信息（GET /consumers/{id}，仅账号 + 头像；已注销账号 data 为 null） */
export interface ConsumerPublic {
  id?: number
  username?: string
  avator?: string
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
  createTime?: string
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
  createTime: string
}

/** 收藏/歌单歌曲关联记录（前端只消费 songId） */
export interface CollectionRow {
  songId: number
}

/** 当前专辑/歌手对象（歌单页是 SongList、歌手页是 Singer，字段按需取用） */
export interface TempAlbum {
  id?: number
  name?: string
  title?: string
  pic?: string
  introduction?: string
  birth?: string
  sex?: number | string
  location?: string
}

// ---- 写接口请求载荷 ----

export interface SignUpPayload {
  username: string
  password: string
  sex: number | string
  phoneNum: string
  email: string
  birth: string
  introduction: string
  location: string
}

/** PATCH /consumers/profile：留空字段不发送，password 为 null 即保持原口令 */
export interface ProfilePayload {
  sex?: number | string
  phoneNum?: string
  email?: string
  birth?: string
  introduction?: string
  location?: string
  password?: string
}

export interface CommentPayload {
  type: number
  songId?: number | string
  songListId?: number | string
  content: string
}

export interface CollectPayload {
  type: number
  songId?: number | string
  songListId?: number | string
}

export interface RankPayload {
  songListId: number | string
  score: number
}

export interface SearchHistoryPayload {
  userId: number | string
  keywords: string
  searchType: number
}
