import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import router from '@/router'

/**
 * 后端地址支持构建期覆盖；默认本机端口，保持现有开发方式。
 * 一个来源派生两个地址，部署只需要 VITE_API_BASE_URL。
 * HOST 给静态资源（/song、/img、/userImages），它们必须留在 /api/v1 之外——
 * <audio>/<img> 带不了 Authorization 头，历史 URL 也按现有前缀存着。
 * API_HOST 给业务接口，与后端 WebMvcConfig 的白名单口径对应。
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9171'

export const HOST = API_BASE_URL
export const API_HOST = `${API_BASE_URL}/api/v1`

// 用 axios 实例而不是全局 axios.defaults，避免污染其它可能的调用方
const http: AxiosInstance = axios.create({
  baseURL: API_HOST,
  timeout: 15000,
  withCredentials: false
})

// 请求拦截器：自动携带 Token。令牌通过 Authorization 头裸 JWT（不带 Bearer）
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('userToken')
  if (token) {
    config.headers.Authorization = token
  }
  return config
})

// 与后端约定一致：400/401/403/413/415/429 与兜底 500 都带中文 message
// （见 GlobalExceptionHandler、JwtAuthenticationInterceptor、RateLimitInterceptor）。
const STATUS_HINT: Record<number, string> = {
  403: '没有权限执行该操作',
  404: '请求的接口不存在',
  405: '该接口不支持此操作',
  413: '文件超出大小限制',
  415: '请求格式不被后端接受',
  429: '操作过于频繁，请稍后再试'
}

/**
 * 把可读的失败原因归一到一个字段上。
 * 超时/断网时没有 response，4xx 时带 response。
 */
function attachUserMessage(error: unknown): { userMessage: string } {
  const e = error as {
    response?: { status?: number; data?: { message?: string } }
    userMessage?: string
  }
  const target = (e.response ?? e) as { userMessage: string }
  if (e.response) {
    const body = e.response.data
    target.userMessage =
      (body && body.message) ||
      STATUS_HINT[e.response.status ?? 0] ||
      '操作失败，请稍后重试'
  } else {
    target.userMessage = '网络异常，请检查连接后重试'
  }
  return target
}

// 响应拦截器
http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const e = error as { response?: { status?: number } }
    const status = e.response && e.response.status
    if (status === 401) {
      // 用户端登录页是 /login-in，'/' 是首页，跳首页等于没提示
      router.replace({
        path: '/login-in',
        query: { redirect: router.currentRoute.value.fullPath }
      })
    }
    return Promise.reject(attachUserMessage(error))
  }
)

/** GET 封装：resolve 后端返回体 R<T> 本身 */
export function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const config: AxiosRequestConfig = {}
  if (params) {
    config.params = params
  }
  return http.get<T>(url, config).then((res) => res.data)
}

/** POST 封装：传对象走 JSON，传 URLSearchParams 走表单 */
export function post<T>(url: string, data?: unknown): Promise<T> {
  return http.post<T>(url, data).then((res) => res.data)
}

/** DELETE 封装 */
export function del<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const config: AxiosRequestConfig = {}
  if (params) {
    config.params = params
  }
  return http.delete<T>(url, config).then((res) => res.data)
}

/** PATCH 封装：部分更新，与后端 @PatchMapping 对应 */
export function patch<T>(url: string, data?: unknown): Promise<T> {
  return http.patch<T>(url, data).then((res) => res.data)
}

/** 导出实例，供需要复用拦截器与 baseURL 的场景使用 */
export default http
