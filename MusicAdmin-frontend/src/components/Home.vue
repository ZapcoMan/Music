<!--
 * 主页
-->
<template>
    <div>
        <TheHeader></TheHeader>
        <TheAside></TheAside>
        <div class="content-box" :class="{'content-collapse': collapse}">
            <router-view></router-view>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import TheHeader from './TheHeader.vue'
import TheAside from './TheAside.vue'
import { bus } from '@/assets/js/bus'

const collapse = ref(false)

function handleCollapse(msg: boolean): void {
    collapse.value = msg
}

onMounted(() => {
    // 通过 Bus 进行组件间通信，折叠侧边栏
    bus.on('collapse', handleCollapse)
})

onBeforeUnmount(() => {
    // bus 是全局单例，不摘掉监听器的话，重新挂载会残留指向已销毁组件的回调
    bus.off('collapse', handleCollapse)
})
</script>
