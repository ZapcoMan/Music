<!--
 * 内容列表（首页的歌单/歌手卡片）
-->
<template>
    <div class="content-list">
        <ul class="section-content">
            <li class="content-item" v-for="item in contentList" :key="item.id">
                <div class="kuo" @click="goAlbum(item, item.name)">
                    <img class="item-img" :src="attachImageUrl(item.pic)">
                    <div class="mask">
                        <svg class="icon">
                            <use xlink:href="#icon-bofang"></use>
                        </svg>
                    </div>
                </div>
                <p class="item-name" style="font-size: 22px; font-weight: 600;">{{item.name||item.title}}</p>
            </li>
        </ul>
    </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useSongStore } from '../store/song'
import { attachImageUrl } from '../utils/common'
import type { TempAlbum } from '../types'

withDefaults(defineProps<{ contentList?: TempAlbum[] }>(), {
    contentList: () => []
})

const router = useRouter()
const songStore = useSongStore()

function goAlbum(item: TempAlbum, type: string | undefined) {
    songStore.setTempList(item)
    if (type) {
        // 歌手
        router.push({ path: `singer-album/${item.id}` })
    } else {
        // 歌单
        router.push({ path: `song-list-album/${item.id}` })
    }
}
</script>

<style lang="scss" scoped>
@import '../assets/css/content-list.scss';
</style>
