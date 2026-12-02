<!--
 * 歌词
-->
<template>
  <div class="song-lyric">
    <h1 class="lyric-title">歌词</h1>
    <!-- 有歌词 -->
    <ul class="has-lyric" v-if="lyr.length" key="index">
      <li v-for="(item, index) in lyr" v-bind:key="index">
        {{ item[1] }}
      </li>
    </ul>
    <!-- 没有歌词 -->
    <div v-else class="no-lyric" key="no-lyric">
      <span>暂无歌词</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { songOfSongId } from '../api/index'
import { HOST } from '../api/http'
import { useSongStore } from '../store/song'
import { useConfigureStore } from '../store/configure'
import { notify, errorMessage, replaceLName, replaceFName } from '../utils/common'
import { parseLyric, type LyricLine } from '../utils/lyric'

const route = useRoute()
const songStore = useSongStore()
const configureStore = useConfigureStore()

const lyr = ref<LyricLine[]>([]) // 当前歌曲的歌词

const curTime = computed(() => songStore.curTime)
const id = computed(() => songStore.id)
const listIndex = computed(() => songStore.listIndex)
const listOfSongs = computed(() => songStore.listOfSongs)

// 从url读取参数（分享链接 ?songId=xxx）
function loadFromQuery() {
  const songIdParam = route.query.songId as string | undefined
  if (songIdParam != null && songIdParam != '') {
    songOfSongId(songIdParam)
      .then((res) => {
        const song = res.data
        if (!song) {
          return
        }
        songStore.setId(song.id)
        songStore.setUrl(HOST + song.url)
        songStore.setPicUrl(HOST + song.pic)
        songStore.setListIndex(0)
        songStore.setTitle(replaceFName(song.name))
        songStore.setArtist(replaceLName(song.name))
        songStore.setLyric(parseLyric(song.lyric))
        configureStore.setIsActive(false)
        lyr.value = songStore.lyric
      })
      .catch((err) => {
        console.error(err)
        notify(errorMessage(err), 'error')
      })
  } else {
    lyr.value = songStore.lyric
  }
}

// id 变化时重算当前曲目歌词
watch(id, () => {
  const song = listOfSongs.value[listIndex.value]
  if (song) {
    lyr.value = parseLyric(song.lyric)
  }
})

// 播放进度推进时高亮当前行
watch(curTime, () => {
  if (lyr.value.length > 0) {
    for (let i = 0; i < lyr.value.length; i++) {
      if (curTime.value >= lyr.value[i][0]) {
        const items = document.querySelectorAll('.has-lyric li')
        for (let j = 0; j < items.length; j++) {
          const el = items[j] as HTMLElement
          el.style.color = '#000'
          el.style.fontSize = '15px'
        }
        const current = items[i] as HTMLElement | undefined
        if (current) {
          current.style.color = '#95d2f6'
          current.style.fontSize = '25px'
        }
      }
    }
  }
})

onMounted(() => {
  loadFromQuery()
})
</script>

<style lang="scss" scoped>
@import "../assets/css/lyric.scss";
</style>
