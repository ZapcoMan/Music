/**
 * 工具函数与 sessionStorage 回读工具。
 * mixin 拆成 utils/common.ts 纯函数后，这些是最容易被改坏、又最影响显示的小函数。
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { replaceLName, replaceFName, attachBirth, changeSex, formatDate } from '@/utils/common'
import { readCache, writeCache } from '@/utils/storage'

describe('utils/common 名字拆分', () => {
  it('replaceLName 取歌手名（- 前），replaceFName 取歌名（- 后）', () => {
    expect(replaceLName('周杰伦-晴天')).toBe('周杰伦')
    expect(replaceFName('周杰伦-晴天')).toBe('晴天')
  })

  it('没有分隔符时 replaceLName 返回整串、replaceFName 返回空', () => {
    expect(replaceLName('纯歌名')).toBe('纯歌名')
    expect(replaceFName('纯歌名')).toBe('')
  })
})

describe('utils/common 展示格式化', () => {
  it('attachBirth 取前 10 位，空值返回空串', () => {
    expect(attachBirth('1990-01-01T00:00:00')).toBe('1990-01-01')
    expect(attachBirth('')).toBe('')
    expect(attachBirth(null)).toBe('')
  })

  it('changeSex 映射性别码', () => {
    expect(changeSex(0)).toBe('女')
    expect(changeSex(1)).toBe('男')
    expect(changeSex(2)).toBe('组合')
    expect(changeSex(3)).toBe('不明')
    expect(changeSex(9)).toBe('')
  })

  it('formatDate 补零格式化为 yyyy-MM-dd', () => {
    expect(formatDate(new Date(2023, 0, 5))).toBe('2023-01-05')
    expect(formatDate('2023-01-05T00:00:00')).toBe('2023-01-05')
    expect(formatDate('')).toBe('')
    expect(formatDate('not-a-date')).toBe('')
  })
})

describe('utils/storage readCache', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
  })

  it('无缓存时返回兜底值', () => {
    expect(readCache('missing', 42)).toBe(42)
  })

  it('命中缓存返回解析后的值', () => {
    window.sessionStorage.setItem('k', JSON.stringify({ a: 1 }))
    expect(readCache('k', {})).toEqual({ a: 1 })
  })

  it('脏 JSON 返回兜底值', () => {
    window.sessionStorage.setItem('k', '{broken')
    expect(readCache('k', 'fallback')).toBe('fallback')
  })

  it('writeCache 写入 JSON 字符串', () => {
    writeCache('k', [1, 2])
    expect(window.sessionStorage.getItem('k')).toBe('[1,2]')
  })
})
