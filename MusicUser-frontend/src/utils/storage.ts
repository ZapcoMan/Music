/**
 * sessionStorage 回读/写入工具，用户端三个 store（configure / user / song）共用。
 *
 * 语义：只有"尚未初始化"（null）才回读，0 / false / '' 等合法零值原样保留。
 * 这是播放器 store 之前修过的一条真实缺陷——原 getter 用 `if (!state.x)` 判断是否回读，
 * 把"未初始化"与"合法零值"混为一谈（listIndex=0 被历史索引替换、isPlay=false 被恢复成 true）。
 */

export function readCache<T>(key: string, fallback: T): T {
  const raw = window.sessionStorage.getItem(key)
  if (raw === null) {
    return fallback
  }
  try {
    const parsed = JSON.parse(raw) as T
    return parsed === null ? fallback : parsed
  } catch {
    return fallback
  }
}

export function writeCache(key: string, value: unknown): void {
  window.sessionStorage.setItem(key, JSON.stringify(value))
}

export function removeCache(key: string): void {
  window.sessionStorage.removeItem(key)
}
