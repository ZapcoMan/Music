import axios from 'axios'
import { get, post, del, patch } from './http'
import type {
  CollectionRow,
  CollectPayload,
  Comment,
  CommentPayload,
  Consumer,
  ConsumerPublic,
  LoginResult,
  ProfilePayload,
  R,
  RankPayload,
  SearchHistoryPayload,
  SignUpPayload,
  Singer,
  Song,
  SongList
} from '@/types'

// ============ 歌手相关 ============
export function getAllSinger(): Promise<R<Singer[]>> {
  return get<R<Singer[]>>('singers')
}
export function getSingerOfSex(sex: number | string): Promise<R<Singer[]>> {
  return get<R<Singer[]>>('singers', { sex })
}

// ============ 歌曲相关 ============
export function songOfSingerId(id: number | string): Promise<R<Song[]>> {
  return get<R<Song[]>>(`singers/${id}/songs`)
}
export function songOfSongId(id: number | string): Promise<R<Song>> {
  return get<R<Song>>(`songs/${id}`)
}
export function likeSongOfName(keywords: string): Promise<R<Song[]>> {
  return get<R<Song[]>>('songs', { keyword: keywords })
}

// ============ 歌单相关 ============
export function getAllSongList(): Promise<R<SongList[]>> {
  return get<R<SongList[]>>('song-lists')
}
export function getSongListOfLikeTitle(keywords: string): Promise<R<SongList[]>> {
  return get<R<SongList[]>>('song-lists', { keyword: keywords })
}
export function getSongListOfLikeStyle(style: string): Promise<R<SongList[]>> {
  return get<R<SongList[]>>('song-lists', { style })
}
export function getRecommendedsongsList(): Promise<R<Song[]>> {
  return get<R<Song[]>>('song-lists/recommended')
}

// ============ 歌单的歌曲相关 ============
export function listSongDetail(songListId: number | string): Promise<R<CollectionRow[]>> {
  return get<R<CollectionRow[]>>(`song-lists/${songListId}/songs`)
}

// ============ 用户相关 ============
// 注册：@RequestBody ConsumerRequest（JSON）
export function SignUp(params: SignUpPayload): Promise<R<unknown>> {
  return post<R<unknown>>('consumers/registrations', params)
}
// 登录：@RequestParam username/password（表单）
export function loginIn(params: URLSearchParams): Promise<R<LoginResult>> {
  return post<R<LoginResult>>('consumers/sessions', params)
}
// 登出：让后端把当前令牌拉黑
export function consumerLogout(): Promise<R<unknown>> {
  return del<R<unknown>>('consumers/sessions')
}
// 查询用户公开信息（账号/头像），已注销账号 data 为 null
export function getUserOfId(id: number | string): Promise<R<ConsumerPublic | null>> {
  return get<R<ConsumerPublic | null>>(`consumers/${id}`)
}
// 查询本人完整资料
export function getMyProfile(): Promise<R<Consumer>> {
  return get<R<Consumer>>('consumers/profile')
}
// 更新用户信息：@RequestBody ConsumerProfileRequest（JSON）
export function updateUserMsg(params: ProfilePayload): Promise<R<unknown>> {
  return patch<R<unknown>>('consumers/profile', params)
}

// 下载音乐：blob 独立实例（url 是完整地址，不走 baseURL）
export function download(url: string): Promise<{ data: Blob }> {
  return axios({ method: 'get', url, responseType: 'blob' })
}

// ============ 评价相关 ============
// 提交评分：RankRequest 表单绑定
export function setRank(params: RankPayload | URLSearchParams): Promise<R<unknown>> {
  return post<R<unknown>>('ranks', params)
}
export function getRankOfSongListId(songListId: number | string): Promise<R<number>> {
  return get<R<number>>(`song-lists/${songListId}/rank`)
}

// ============ 评论相关 ============
// 提交评论：CommentRequest 表单绑定
export function setComment(params: CommentPayload | URLSearchParams): Promise<R<unknown>> {
  return post<R<unknown>>('comments', params)
}
export function setLike(id: number | string): Promise<R<unknown>> {
  return post<R<unknown>>(`comments/${id}/likes`)
}
export function getAllComment(type: number | string, id: number | string): Promise<R<Comment[]>> {
  if (type == 0) {
    // 歌曲
    return get<R<Comment[]>>(`songs/${id}/comments`)
  }
  // 歌单
  return get<R<Comment[]>>(`song-lists/${id}/comments`)
}
// 精选评论（歌单评论高频词）。后端只有 /song-lists/{songListId}/frequent-words 这一个端点，
// 且 SQL 统计的是 type=1 的歌单评论——此前前端误写成 /songs/{id}/frequent-words，永远 404。
export function getfeaturedComment(songListId: number | string): Promise<R<string[]>> {
  return get<R<string[]>>(`song-lists/${songListId}/frequent-words`)
}

// ============ 收藏相关 ============
// 新增收藏：@RequestParam type/songId/songListId（表单）
export function setCollect(params: CollectPayload | URLSearchParams): Promise<R<unknown>> {
  return post<R<unknown>>('collections', params)
}
export function getCollectOfUserId(): Promise<R<CollectionRow[]>> {
  return get<R<CollectionRow[]>>('collections/mine')
}
export function delCollectOfUserId(songId: number | string): Promise<R<boolean>> {
  return del<R<boolean>>('collections', { songId })
}

// ============ 搜索历史 ============
/**
 * 后端用 @RequestParam 接收的写接口要的是表单。
 * axios 拿到普通对象会自动编成 application/json，参数落不到 @RequestParam，
 * 请求当场 400，所以统一在 api 层转一次，调用方写法不必跟着改。
 */
const toForm = (obj: Record<string, unknown>): URLSearchParams => {
  const form = new URLSearchParams()
  Object.keys(obj || {}).forEach((key) => {
    const value = obj[key]
    // null/undefined 经 append 会变成字符串 "null"/"undefined"
    if (value !== undefined && value !== null) {
      form.append(key, String(value))
    }
  })
  return form
}

export function recordSearchHistory(params: SearchHistoryPayload): Promise<R<unknown>> {
  return post<R<unknown>>('search-history', toForm(params as unknown as Record<string, unknown>))
}
export function getRecentSearchHistory(limit = 20): Promise<R<unknown>> {
  return get<R<unknown>>('search-history', { limit })
}
export function getRecentSearchKeywords(limit = 10): Promise<R<string[]>> {
  return get<R<string[]>>('search-history/keywords', { limit })
}
export function clearSearchHistory(): Promise<R<boolean>> {
  return del<R<boolean>>('search-history')
}
