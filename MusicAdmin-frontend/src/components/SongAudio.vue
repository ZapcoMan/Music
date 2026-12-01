<!--
 * 播放器
-->
<template>
    <div class="song-audio">
        <audio id="player"
            :src="url"
            controls
            preload = "true"
            @canplay="startPlay"
            @ended="ended"
        ></audio>
    </div>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { storeToRefs } from 'pinia'
import { usePlayerStore } from '@/store'

const playerStore = usePlayerStore()
const { url, isPlay } = storeToRefs(playerStore)

function getPlayer(): HTMLAudioElement {
    return document.querySelector('#player') as HTMLAudioElement
}

// 获取链接后准备播放
function startPlay(): void {
    // play() 返回 Promise：没有用户手势时浏览器会拒绝，不接住就是 Unhandled rejection
    getPlayer().play().catch(() => {
        playerStore.setIsPlay(false)
    })
}

// 播放完成之后触发
function ended(): void {
    playerStore.setIsPlay(false)
}

// 开始、暂停
function togglePlay(): void {
    const player = getPlayer()
    if (isPlay.value) {
        player.play().catch(() => {
            playerStore.setIsPlay(false)
        })
    } else {
        player.pause()
    }
}

// 监听播放还是暂停
watch(isPlay, () => {
    togglePlay()
})
</script>

<style>
    .song-audio {
        display: none;
    }
</style>
