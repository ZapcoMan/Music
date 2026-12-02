export interface NavItem {
  name: string
  path: string | number
}

// 左侧导航栏
export const navMsg: NavItem[] = [
  { name: '首页', path: '/' },
  { name: '歌单', path: '/song-list' },
  { name: '歌手', path: '/singer' },
  { name: '我的音乐', path: '/my-music' }
]

// 右侧导航栏
export const loginMsg: NavItem[] = [
  { name: '登录', path: '/login-in' },
  { name: '注册', path: '/sign-up' }
]

// 用户下拉菜单（退出用 path=0 作哨兵值）
export const menuList: NavItem[] = [
  { name: '设置', path: '/setting' },
  { name: '退出', path: 0 }
]
