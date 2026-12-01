import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/pages/Login.vue')
  },
  {
    path: '/Home',
    component: () => import('@/components/Home.vue'),
    children: [
      { path: '/Info', component: () => import('@/pages/InfoPage.vue') },
      { path: '/Consumer', component: () => import('@/pages/ConsumerPage.vue') },
      { path: '/Singer', component: () => import('@/pages/SingerPage.vue') },
      { path: '/SongList', component: () => import('@/pages/SongListPage.vue') },
      { path: '/Song', component: () => import('@/pages/SongPage.vue') },
      { path: '/ListSong', component: () => import('@/pages/ListSongPage.vue') },
      { path: '/Collect', component: () => import('@/pages/CollectPage.vue') },
      { path: '/Comment', component: () => import('@/pages/CommentPage.vue') }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 管理端导航守卫：数据请求已由后端强制鉴权，这里补前端侧的引导，不是安全边界。
const PUBLIC_PATHS = ['/']

router.beforeEach((to) => {
  if (PUBLIC_PATHS.indexOf(to.path) !== -1) {
    return true
  }
  if (localStorage.getItem('adminToken')) {
    return true
  }
  return '/'
})

export default router
