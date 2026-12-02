import { ElNotification } from 'element-plus'
import { HOST } from '@/api/http'

/**
 * 原 mixins/index.js 里的纯工具方法集中到这里。
 * Vue 3 移除了 this.$notify / this.$message，改为显式调用 Element Plus 的
 * ElNotification / ElMessage；this.$store.state.configure.HOST 改为直接 import HOST。
 */

export type NotifyType = 'success' | 'warning' | 'error' | 'info'

export function notify(title: string, type: NotifyType): void {
  ElNotification({ title, type })
}

/** 根据相对地址拼接静态资源绝对地址；空值回退到默认头像 */
export function attachImageUrl(srcUrl: string | null | undefined): string {
  return srcUrl ? `${HOST}${srcUrl}` : `${HOST}/img/user.jpg`
}

/** 获取名字前半部分——歌手名 */
export function replaceLName(str: string): string {
  return str.split('-')[0] ?? ''
}

/** 获取名字后半部分——歌名 */
export function replaceFName(str: string): string {
  return str.split('-')[1] ?? ''
}

/** 生日取前 10 位（yyyy-MM-dd），空值返回空串 */
export function attachBirth(val: string | null | undefined): string {
  if (val === null || val === undefined || val === '') return ''
  return String(val).substring(0, 10)
}

/** 性别码映射：0 女 / 1 男 / 2 组合 / 3 不明，其它返回空串 */
export function changeSex(value: number | string | null | undefined): string {
  if (value === 0 || value === '0') return '女'
  if (value === 1 || value === '1') return '男'
  if (value === 2 || value === '2') return '组合'
  if (value === 3 || value === '3') return '不明'
  return ''
}

/** 日期统一格式化为 yyyy-MM-dd（月日补零），空值或非法日期返回空串 */
export function formatDate(d: string | Date | null | undefined): string {
  if (!d) return ''
  const date = d instanceof Date ? d : new Date(d)
  if (Number.isNaN(date.getTime())) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 从 axios 拦截器归一化后的错误对象里取可读文案 */
export function errorMessage(err: unknown): string {
  const e = err as { userMessage?: string }
  return e?.userMessage || '请求失败，请稍后重试'
}
