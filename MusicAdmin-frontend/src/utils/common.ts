import { ElMessage, ElNotification } from 'element-plus'
import { HOST } from '@/api/http'

/**
 * 原 mixins/index.js 里的纯工具方法集中到这里。
 * Vue 3 移除了 this.$notify / this.$message，改为显式调用 Element Plus 的
 * ElNotification / ElMessage；this.$store.state.HOST 改为直接 import HOST。
 */

export type NotifyType = 'success' | 'warning' | 'error' | 'info'

export function notify(title: string, type: NotifyType): void {
  ElNotification({ title, type })
}

/** 根据相对地址拼接静态资源绝对地址 */
export function getUrl(url: string): string {
  return `${HOST}/${url}`
}

/** 性别码映射：0 女 / 1 男 / 2 组合 / 3 不明，其它返回空串 */
export function changeSex(value: number | string | null | undefined): string {
  if (value === 0 || value === '0') return '女'
  if (value === 1 || value === '1') return '男'
  if (value === 2 || value === '2') return '组合'
  if (value === 3 || value === '3') return '不明'
  return ''
}

/** 生日取前 10 位（yyyy-MM-dd），空值返回空串 */
export function attachBirth(val: string | number | Date | null | undefined): string {
  if (val === null || val === undefined || val === '') return ''
  return String(val).substring(0, 10)
}

/** 上传图片之前的校验（jpg/png、小于 2MB） */
export function beforeAvatorUpload(file: File): boolean {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  if (!isJPG) {
    ElMessage.error('上传头像图片只能是jpg或png格式')
    return false
  }
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isLt2M) {
    ElMessage.error('上传头像图片大小不能超过2MB')
    return false
  }
  return true
}

/** 从 axios 拦截器归一化后的错误对象里取可读文案 */
export function errorMessage(err: unknown): string {
  const e = err as { userMessage?: string }
  return e?.userMessage || '请求失败，请稍后重试'
}

/** 生日/日期统一格式化为 yyyy-MM-dd（月日补零，与库中既有生日格式一致），空值或非法日期返回空串 */
export function formatDate(d: string | Date | null | undefined): string {
  if (!d) return ''
  const date = d instanceof Date ? d : new Date(d)
  if (Number.isNaN(date.getTime())) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
