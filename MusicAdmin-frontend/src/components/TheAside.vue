<!--
 * 左侧滑动菜单
-->
<template>
    <div class="sidebar">
        <el-menu
            class="sidebar-el-menu"
            :default-active="onRoutes"
            :collapse="collapse"
            background-color="#ffffff"
            text-color="#d7d7d7"
            active-text-color="#20a0ff"
            router
        >
            <el-menu-item v-for="item in items" :key="item.index" :index="item.index">
                <i :class="item.icon" style="font-size: 26px;">
                    <b style="font-size: 20px;">{{ item.title }}</b>
                </i>
            </el-menu-item>
        </el-menu>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { bus } from '@/assets/js/bus'

interface MenuItem {
    icon: string
    index: string
    title: string
}

const collapse = ref(false)

const items: MenuItem[] = [
    { icon: 'iconfont icon-home-menu', index: 'Info', title: '系统首页' },
    { icon: 'iconfont icon-user-menu', index: 'Consumer', title: '用户管理' },
    { icon: 'iconfont icon-singer-menu', index: 'Singer', title: '歌手管理' },
    { icon: 'iconfont icon-sing-list-menu', index: 'SongList', title: '歌单管理' }
]

const route = useRoute()
const onRoutes = computed(() => route.path.replace('/', ''))

function handleCollapse(msg: boolean): void {
    collapse.value = msg
}

onMounted(() => {
    bus.on('collapse', handleCollapse)
})

onBeforeUnmount(() => {
    bus.off('collapse', handleCollapse)
})
</script>

<style scoped>
.sidebar {
    display: block;
    position: absolute;
    left: 0;
    top: 70px;
    bottom: 0;
    background-color: #ffffff;
    overflow-y: scroll;
}

.sidebar::-webkit-scrollbar{
    width: 0;
}

.sidebar-el-menu:not(.el-menu--collapse){
    width: 150px;
}

.sidebar >ul {
    height: 100%;
}
</style>
