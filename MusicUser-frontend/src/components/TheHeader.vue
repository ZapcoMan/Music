<!--
 * 页面头部
-->
<template>
  <div class="the-header">
    <div class="header-logo" @click="goHome">
        <img :src="logoImg" style="height: 30px;">
        <span style="color: rgba(67,52,166,0.71)">音乐网</span>
    </div>
    <ul class="navbar">
        <li :class="{active: item.name == activeName}" v-for="item in navMsg" :key="item.path" @click="goPage(item.path, item.name)">
            {{item.name}}
        </li>
        <li>
            <div class="header-search">
                <input type="text" placeholder="搜索音乐" @keyup.enter="goSearch()" v-model="keywords">
                <div class="search-btn" @click="goSearch()">
                </div>
            </div>
        </li>
        <template v-if="!loginIn">
            <li :class="{active: item.name == activeName}" v-for="item in loginMsg" :key="item.path" @click="goPage(item.path, item.name)">
                {{item.name}}
            </li>
        </template>
    </ul>
    <div class="header-right" v-show="loginIn">
        <div id='user' ref="userRef">
            <img :src='attachImageUrl(avator)'>
        </div>
        <ul class="menu" ref="menuRef">
            <li v-for="item in menuList" :key="item.path" @click="goMenuList(item.path)">{{item.name}}</li>
        </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { navMsg, loginMsg, menuList } from '../assets/data/header'
import { consumerLogout } from '../api/index'
import { useConfigureStore } from '../store/configure'
import { useUserStore } from '../store/user'
import { attachImageUrl, notify } from '../utils/common'
import logoImg from '../assets/img/logo02.jpg'

const router = useRouter()
const configureStore = useConfigureStore()
const userStore = useUserStore()

const keywords = ref('')
const userRef = ref<HTMLElement>()
const menuRef = ref<HTMLElement>()

const activeName = computed(() => configureStore.activeName)
const loginIn = computed(() => configureStore.loginIn)
const avator = computed(() => userStore.avator)

function goHome() {
    router.push({ path: '/' })
}

function goPage(path: string | number, name: string) {
    if (!configureStore.loginIn && path === '/my-music') {
        notify('请先登录', 'warning')
    } else {
        configureStore.setActiveName(name)
        router.push({ path: path as string })
    }
}

function goSearch() {
    router.push({ path: '/search', query: { keywords: keywords.value } })
}

function goMenuList(path: string | number) {
    if (path === 0) {
        // 同管理端：先吊销令牌，再清本地。
        // 原实现只删了 localStorage 的 userToken——令牌在过期前依旧可用；
        // 而 userId/username/avator 存在 sessionStorage 里没有任何清理。
        const cleanup = () => {
            localStorage.removeItem('userToken')
            window.sessionStorage.removeItem('userId')
            window.sessionStorage.removeItem('username')
            window.sessionStorage.removeItem('avator')
            configureStore.setLoginIn(false)
            configureStore.setIsActive(false)
            router.go(0)
        }
        consumerLogout().then(cleanup).catch(cleanup)
    } else {
        router.push({ path: path as string })
    }
}

// 下拉菜单的显隐：此前三个监听全是匿名函数、且整个组件没有 beforeDestroy，
// 路由切换后监听器随已销毁的实例残留。现在显式挂到具名函数并在 onBeforeUnmount 解绑。
function showMenu(e: MouseEvent) {
    menuRef.value?.classList.add('show')
    e.stopPropagation() // 关键在于阻止冒泡
}
function stopMenuBubble(e: MouseEvent) {
    e.stopPropagation() // 点击菜单内部时阻止冒泡，避免点击内部关闭菜单
}
function hideMenu() {
    menuRef.value?.classList.remove('show')
}

onMounted(() => {
    userRef.value?.addEventListener('click', showMenu, false)
    menuRef.value?.addEventListener('click', stopMenuBubble, false)
    document.addEventListener('click', hideMenu, false)
})

onBeforeUnmount(() => {
    userRef.value?.removeEventListener('click', showMenu, false)
    menuRef.value?.removeEventListener('click', stopMenuBubble, false)
    menuRef.value?.classList.remove('show')
    document.removeEventListener('click', hideMenu, false)
})
</script>

<style lang="scss" scoped>
@import '../assets/css/the-header.scss';
</style>
