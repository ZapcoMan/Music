import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ElMessage } from 'element-plus'
import { attachBirth, beforeAvatorUpload, changeSex, errorMessage, formatDate } from '@/utils/common'

// 纯函数测试不依赖真实 Element Plus，mock 掉 ElMessage / ElNotification
vi.mock('element-plus', () => ({
  ElMessage: { error: vi.fn() },
  ElNotification: vi.fn()
}))

describe('changeSex', () => {
  it('四个已知取值映射为中文', () => {
    expect(changeSex(0)).toBe('女')
    expect(changeSex(1)).toBe('男')
    expect(changeSex(2)).toBe('组合')
    expect(changeSex(3)).toBe('不明')
  })

  it('空串与 null 不应被当作"女"', () => {
    expect(changeSex('')).not.toBe('女')
    expect(changeSex(null)).toBe('')
    expect(changeSex(undefined)).toBe('')
  })

  it('未知编码返回空而不是把原始值直接渲染出去', () => {
    expect(changeSex(99)).toBe('')
  })

  it('字符串形式的已知编码也能识别（兼容表单提交）', () => {
    expect(changeSex('1')).toBe('男')
    expect(changeSex('2')).toBe('组合')
  })
})

describe('attachBirth', () => {
  it('截取日期部分', () => {
    expect(attachBirth('2024-05-07 22:25:21')).toBe('2024-05-07')
    expect(attachBirth('1979-01-18')).toBe('1979-01-18')
  })

  it('null 与 undefined 返回空串，不能渲染出字符串 null', () => {
    expect(attachBirth(null)).toBe('')
    expect(attachBirth(undefined)).toBe('')
  })
})

describe('formatDate', () => {
  it('Date 对象补零格式化', () => {
    expect(formatDate(new Date(2024, 4, 7))).toBe('2024-05-07')
  })

  it('字符串日期补零格式化', () => {
    expect(formatDate('2024-5-7')).toBe('2024-05-07')
  })

  it('空值与非法日期返回空串', () => {
    expect(formatDate(null)).toBe('')
    expect(formatDate(undefined)).toBe('')
    expect(formatDate('')).toBe('')
  })
})

describe('beforeAvatorUpload', () => {
  beforeEach(() => {
    vi.mocked(ElMessage.error).mockClear()
  })

  it('非 jpg/png 拒绝并给出原因', () => {
    const ok = beforeAvatorUpload({ type: 'image/gif', size: 1024 } as unknown as File)
    expect(ok).toBe(false)
    expect(ElMessage.error).toHaveBeenCalled()
  })

  it('超过 2MB 拒绝', () => {
    const ok = beforeAvatorUpload({ type: 'image/png', size: 3 * 1024 * 1024 } as unknown as File)
    expect(ok).toBe(false)
    expect(ElMessage.error).toHaveBeenCalled()
  })

  it('合法图片通过且不产生提示', () => {
    const ok = beforeAvatorUpload({ type: 'image/jpeg', size: 500 * 1024 } as unknown as File)
    expect(ok).toBe(true)
    expect(ElMessage.error).not.toHaveBeenCalled()
  })
})

describe('errorMessage', () => {
  it('取归一化后的 userMessage', () => {
    expect(errorMessage({ userMessage: '后端错误' })).toBe('后端错误')
  })

  it('无 userMessage 时给默认值', () => {
    expect(errorMessage(null)).toBe('请求失败，请稍后重试')
    expect(errorMessage({})).toBe('请求失败，请稍后重试')
  })
})
