<!--
 * 页面头部
-->
<template>
    <div class="header">
        <!-- 折叠图片 -->
        <div class="collapse-btn" @click="collapseChange">
            <el-icon><Menu /></el-icon>
        </div>
        <div class="logo">音乐网后台管理系统</div>
        <div class="header-right">
            <div class="btn-fullscreen" @click="handleFullScreen">
                <el-tooltip :content="fullscreen ? `取消全屏` : `全屏`" placement="bottom">
                    <el-icon><FullScreen /></el-icon>
                </el-tooltip>
            </div>
            <div class="user-avator">
                <img src="../assets/img/user.jpg"/>
            </div>
            <el-dropdown class="user-name" trigger="click" @command="handleCommand">
                <span class="el-dropdown-link">
                    {{ userName }}
                    <el-icon><CaretBottom /></el-icon>
                </span>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { CaretBottom, FullScreen, Menu } from '@element-plus/icons-vue'
import { bus } from '@/assets/js/bus'
import { adminLogout } from '@/api'

const router = useRouter()
const collapse = ref(false)
const fullscreen = ref(false)

const userName = computed(() => localStorage.getItem('userName'))

// 侧边栏折叠
function collapseChange(): void {
    collapse.value = !collapse.value
    bus.emit('collapse', collapse.value)
}

// 全屏事件
function handleFullScreen(): void {
    if (fullscreen.value) {
        const doc = document as Document & {
            webkitCancelFullScreen?: () => void
            mozCancelFullScreen?: () => void
            msExitFullScreen?: () => void
        }
        if (document.exitFullscreen) {
            document.exitFullscreen()
        } else if (doc.webkitCancelFullScreen) {
            doc.webkitCancelFullScreen()
        } else if (doc.mozCancelFullScreen) {
            doc.mozCancelFullScreen()
        } else if (doc.msExitFullScreen) {
            doc.msExitFullScreen()
        }
    } else {
        const element = document.documentElement as HTMLElement & {
            webkitRequestFullScreen?: () => void
            mozRequestFullScreen?: () => void
            msRequestFullScreen?: () => void
        }
        if (element.requestFullscreen) {
            element.requestFullscreen()
        } else if (element.webkitRequestFullScreen) {
            element.webkitRequestFullScreen()
        } else if (element.mozRequestFullScreen) {
            element.mozRequestFullScreen()
        } else if (element.msRequestFullScreen) {
            element.msRequestFullScreen()
        }
    }
    fullscreen.value = !fullscreen.value
}

function handleCommand(command: string | number | object): void {
    if (command === 'logout') {
        // 先让后端把当前令牌放进黑名单，再清本地。
        // 吊销失败也照样清理并跳转，不能因为后端不可达把用户困在已登录状态。
        const cleanup = () => {
            localStorage.removeItem('adminToken')
            localStorage.removeItem('userName')
            router.push('/')
        }
        adminLogout().then(cleanup).catch(cleanup)
    }
}
</script>

<style scoped>
.header{
    position: relative;
    background-color: #3186cb;
    box-sizing: border-box;
    width: 100%;
    height: 70px;
    font-size: 22px;
    color: #ffffff;
}

.collapse-btn{
    float: left;
    padding: 0 21px;
    cursor: pointer;
    line-height: 70px;
}

.header .logo{
    float: left;
    line-height: 70px;
}

.header-right{
    float: right;
    padding-right: 50px;
    display:flex;
    height: 70px;
    align-items: center;
}

.btn-fullscreen{
    transform: rotate(45deg);
    margin-right: 5px;
    font-size: 24px;
}

.user-avator{
    margin-left: 20px;
}

.user-avator img{
    display: block;
    width: 63px;
    height: 63px;
    border-radius: 5px;
}

.user-name{
    margin-left: 10px;
    font-size: 22px;
}

.el-dropdown-link{
    color: #ffffff;
    cursor: pointer;
}
</style>
