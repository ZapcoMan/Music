import { get, post, del, patch } from './http'
import type {
  Consumer,
  ConsumerPayload,
  LoginPayload,
  LoginResult,
  PageResult,
  R,
  Singer,
  SingerPayload,
  Song,
  SongList,
  StatisticsOverview
} from '@/types'

// ============ 登录 / 登出 ============
// 判断管理员是否登录成功
export function getLoginStatus(params: LoginPayload | URLSearchParams): Promise<R<LoginResult>> {
  return post<R<LoginResult>>('admin/sessions', params)
}
// 登出：让后端把当前令牌放进黑名单
export function adminLogout(): Promise<R<unknown>> {
  return del<R<unknown>>('admin/sessions')
}

// ============ 歌手相关 ============
export function getAllSinger(): Promise<R<Singer[]>> {
  return get<R<Singer[]>>('singers')
}
export function getSingerByPage(pageNum: number, pageSize: number, keyword: string): Promise<R<PageResult<Singer>>> {
  return get<R<PageResult<Singer>>>('singers/page', { pageNum, pageSize, keyword: keyword || '' })
}
export function setSinger(params: SingerPayload): Promise<R<unknown>> {
  return post<R<unknown>>('singers', params)
}
export function updateSinger(id: number | string, params: SingerPayload): Promise<R<unknown>> {
  return patch<R<unknown>>(`singers/${id}`, params)
}
export function delSinger(id: number): Promise<R<boolean>> {
  return del<R<boolean>>(`singers/${id}`)
}

// ============ 歌曲相关 ============
export function songOfSingerId(id: number | string): Promise<R<Song[]>> {
  return get<R<Song[]>>(`singers/${id}/songs`)
}
export function updateSong(id: number | string, params: URLSearchParams): Promise<R<unknown>> {
  return patch<R<unknown>>(`songs/${id}`, params)
}
export function delSong(id: number): Promise<R<boolean>> {
  return del<R<boolean>>(`songs/${id}`)
}
export function songOfSongId(id: number): Promise<R<Song>> {
  return get<R<Song>>(`songs/${id}`)
}
export function songOfSongName(songName: string): Promise<R<Song[]>> {
  return get<R<Song[]>>('songs', { songName })
}
export function allSong(): Promise<R<Song[]>> {
  return get<R<Song[]>>('songs')
}

// ============ 歌单相关 ============
export function getAllSongList(): Promise<R<SongList[]>> {
  return get<R<SongList[]>>('song-lists')
}
export function getSongListByPage(pageNum: number, pageSize: number): Promise<R<PageResult<SongList>>> {
  return get<R<PageResult<SongList>>>('song-lists/page', { pageNum, pageSize })
}
export function setSongList(params: URLSearchParams): Promise<R<unknown>> {
  return post<R<unknown>>('song-lists', params)
}
export function updateSongList(id: number | string, params: URLSearchParams): Promise<R<unknown>> {
  return patch<R<unknown>>(`song-lists/${id}`, params)
}
export function delSongList(id: number): Promise<R<boolean>> {
  return del<R<boolean>>(`song-lists/${id}`)
}

// ============ 歌单的歌曲相关 ============
export function listSongDetail(songListId: number | string): Promise<R<Array<{ songId: number }>>> {
  return get<R<Array<{ songId: number }>>>(`song-lists/${songListId}/songs`)
}
export function listSongAdd(songListId: number | string, params: URLSearchParams): Promise<R<unknown>> {
  return post<R<unknown>>(`song-lists/${songListId}/songs`, params)
}
export function delListSong(songId: number, songListId: number | string): Promise<R<boolean>> {
  return del<R<boolean>>(`song-lists/${songListId}/songs/${songId}`)
}

// ============ 用户相关 ============
export function getAllConsumer(): Promise<R<Consumer[]>> {
  return get<R<Consumer[]>>('consumers')
}
export function getConsumerByPage(pageNum: number, pageSize: number, keyword: string): Promise<R<PageResult<Consumer>>> {
  return get<R<PageResult<Consumer>>>('consumers/page', { pageNum, pageSize, keyword: keyword || '' })
}
export function setConsumer(params: ConsumerPayload): Promise<R<unknown>> {
  return post<R<unknown>>('consumers/registrations', params)
}
export function updateConsumer(id: number | string, params: ConsumerPayload): Promise<R<unknown>> {
  return patch<R<unknown>>(`consumers/${id}`, params)
}
export function delConsumer(id: number): Promise<R<boolean>> {
  return del<R<boolean>>(`consumers/${id}`)
}
export function getUserOfId(id: number): Promise<R<Consumer>> {
  return get<R<Consumer>>(`consumers/${id}`)
}

// ============ 收藏 ============
export function getCollectOfUserId(): Promise<R<Array<{ songId: number }>>> {
  return get<R<Array<{ songId: number }>>>('collections/mine')
}
export function deleteCollection(songId: number): Promise<R<boolean>> {
  return del<R<boolean>>('collections', { songId })
}

// ============ 评论 ============
export function getCommentOfSongListId(songListId: number | string): Promise<R<import('@/types').Comment[]>> {
  return get<R<import('@/types').Comment[]>>(`song-lists/${songListId}/comments`)
}
export function deleteComment(id: number): Promise<R<boolean>> {
  return del<R<boolean>>(`comments/${id}`)
}

// ============ 统计 ============
export function getStatisticsOverview(): Promise<R<StatisticsOverview>> {
  return get<R<StatisticsOverview>>('statistics/overview')
}
