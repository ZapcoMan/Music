<!--
 * 歌手专辑
-->
<template>
    <div class="singer-album">
        <div class="album-slide">
            <div class="singer-img">
                <img :src="attachImageUrl(singer.pic)" />
            </div>
            <ul class="info">
                <li v-if="singer.sex == 0 || singer.sex == 1">
                    {{ changeSex(singer.sex) }}
                </li>
                <li>生日：{{ formatDate(singer.birth) }}</li>
                <li>故乡：{{ singer.location }}</li>
            </ul>
        </div>
        <div class="album-content">
            <div class="intro">
                <h2>{{ singer.name }}</h2>
                <span>{{ singer.introduction }}</span>
            </div>
            <div class="content">
                <album-content :songList="listOfSongs">
                    <template #title>歌单</template>
                </album-content>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { songOfSingerId } from '../api/index'
import { useSongStore } from '../store/song'
import { attachImageUrl, notify, errorMessage, formatDate, changeSex } from '../utils/common'
import AlbumContent from '../components/AlbumContent.vue'
import type { TempAlbum } from '../types'

const route = useRoute()
const songStore = useSongStore()

const singerId = ref('') // 前面传来的歌手id
const singer = ref<TempAlbum>({}) // 当前歌手信息

const listOfSongs = computed(() => songStore.listOfSongs)

singerId.value = route.params.id as string
singer.value = songStore.tempList

// 根据歌手id查询歌曲
function getSongOfSingerId() {
    songOfSingerId(singerId.value)
        .then((res) => {
            // 歌曲数组在 res.data，此前误把整个 R 信封当列表提交进 store
            songStore.setListOfSongs(res.data || [])
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

getSongOfSingerId()
</script>

<style lang="scss" scoped>
@import "../assets/css/singer-album.scss";
</style>
