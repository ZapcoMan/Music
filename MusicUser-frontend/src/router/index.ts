import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

// 路由一律懒加载：页面切到 Vue 3 + Vite 后不再在入口处静态 import 全部页面。
const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('@/pages/Home.vue') },
  { path: '/my-music', name: 'my-music', component: () => import('@/pages/MyMusic.vue') },
  { path: '/singer', name: 'singer', component: () => import('@/pages/Singer.vue') },
  { path: '/song-list', name: 'song-list', component: () => import('@/pages/SongList.vue') },
  { path: '/search', name: 'search', component: () => import('@/pages/Search.vue') },
  { path: '/lyric', name: 'lyric', component: () => import('@/pages/Lyric.vue') },
  { path: '/sign-up', name: 'sign-up', component: () => import('@/pages/SignUp.vue') },
  { path: '/login-in', name: 'login-in', component: () => import('@/pages/LoginIn.vue') },
  { path: '/setting', name: 'setting', component: () => import('@/pages/Setting.vue') },
  { path: '/singer-album/:id', name: 'singer-album', component: () => import('@/pages/SingerAlbum.vue') },
  { path: '/song-list-album/:id', name: 'song-list-album', component: () => import('@/pages/SongListAlbum.vue') }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
