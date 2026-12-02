<!--
 * 歌曲播放器
-->
<template>
    <div class="song-audio">
        <audio ref="player"
            :src="songStore.url"
            controls
            preload="true"
            @canplay="startPlay"
            @ended="ended"
            @timeupdate="timeupdate"
        ></audio>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useSongStore } from '../store/song'

const songStore = useSongStore()
const player = ref<HTMLAudioElement>()

// 监听播放还是暂停
watch(
    () => songStore.isPlay,
    () => {
        togglePlay()
    }
)
// 跳转到指定播放时刻
watch(
    () => songStore.changeTime,
    () => {
        if (player.value) {
            player.value.currentTime = songStore.changeTime
        }
    }
)
// 改变音量
watch(
    () => songStore.volume,
    (val) => {
        if (player.value) {
            player.value.volume = val
        }
    }
)

// 获取链接后准备播放
function startPlay() {
    const p = player.value
    if (!p) return
    songStore.setDuration(p.duration)
    songStore.setIsPlay(false)
}

// 播放完成之后触发
function ended() {
    songStore.setIsPlay(false)
    songStore.setCurTime(0)
    songStore.setAutoNext(!songStore.autoNext)
}

// 开始、暂停
function togglePlay() {
    const p = player.value
    if (!p) return
    if (songStore.isPlay) {
        // play() 是 Promise：被浏览器拒绝（缺少用户手势、加载被打断）时
        // 若不接住，除了 Unhandled rejection 还会让状态停在"播放中"
        p.play().catch(() => {
            songStore.setIsPlay(false)
        })
    } else {
        p.pause()
    }
}

// 音乐播放时记录音乐的播放位置
function timeupdate() {
    if (player.value) {
        songStore.setCurTime(player.value.currentTime)
    }
}
</script>

<style>
    .song-audio {
        display: none;
    }
</style>
