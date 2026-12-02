<!--
 * 播放列表
-->
<template>
    <transition name="slide-fade">
        <div class="the-aside" v-if="showAside">
            <h2 class="title">播放列表</h2>
            <ul class="menus">
                <li v-for="(item, index) in listOfSongs" :key="item.id" :class="{'is-play': id==item.id}"
                @click="toplay(item.id, item.url, item.pic, index, item.name, item.lyric)">
                    {{replaceFName(item.name)}}
                </li>
            </ul>
        </div>
    </transition>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useConfigureStore } from '../store/configure'
import { useSongStore } from '../store/song'
import { replaceFName } from '../utils/common'
import { usePlayer } from '../composables/usePlayer'

const configureStore = useConfigureStore()
const songStore = useSongStore()
const { toplay } = usePlayer()

const showAside = computed(() => configureStore.showAside)
const listOfSongs = computed(() => songStore.listOfSongs)
const id = computed(() => songStore.id)

// 点击页面任意处收起侧栏。此前用匿名函数且从不解除监听。
function closeAside() {
    configureStore.setShowAside(false)
}

onMounted(() => {
    document.addEventListener('click', closeAside, true)
})

onBeforeUnmount(() => {
    // capture 参数必须与注册时一致，否则移除不生效
    document.removeEventListener('click', closeAside, true)
})
</script>

<style lang="scss" scoped>
@import '../assets/css/the-aside.scss';
</style>
