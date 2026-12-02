<!--
 * 歌单专辑列表
-->
<template>
    <div class="song-list-album">
        <div class="album-slide">
            <div class="album-img">
                <img :src="attachImageUrl(tempList.pic)">
            </div>
            <div class="album-info">
                <h2>简介：</h2>
                <span>
                    {{tempList.introduction}}
                </span>
            </div>
        </div>
        <div class="album-content">
            <div class="album-title">
                <p>{{tempList.title}}</p>
            </div>
            <div class="album-score">
                <div>
                    <h3>歌单评分：</h3>
                    <div>
                        <el-rate v-model="average" disabled></el-rate>
                    </div>
                </div>
                <span>{{average*2}}</span>
                <div>
                    <h3>评价：</h3>
                    <div @click="setRank">
                        <el-rate v-model="rank" allow-half show-text></el-rate>
                    </div>
                </div>
            </div>
            <div class="songs-body">
                <album-content :songList="listOfSongs">
                    <template #title>
                        <i class="iconfont icon-r-list" style="font-size: 26px"></i>
                        <b style="font-size: 24px"> 歌单</b>
                    </template>
                </album-content>
                <comment :playId="songListId" :type="1"></comment>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { listSongDetail, songOfSongId, setRank as submitRank, getRankOfSongListId } from '../api/index'
import { useSongStore } from '../store/song'
import { useConfigureStore } from '../store/configure'
import { attachImageUrl, notify, errorMessage } from '../utils/common'
import AlbumContent from '../components/AlbumContent.vue'
import Comment from '../components/Comment.vue'
import type { Song } from '../types'

const route = useRoute()
const songStore = useSongStore()
const configureStore = useConfigureStore()

const songLists = ref<Song[]>([]) // 当前页面需要展示的歌曲列表
const songListId = ref('') // 前面传来的歌单id
const average = ref(0) // 平均分
const rank = ref(0) // 提交评价的分数

const listOfSongs = computed(() => songStore.listOfSongs)
const tempList = computed(() => songStore.tempList)
const loginIn = computed(() => configureStore.loginIn)

songListId.value = route.params.id as string

// 获取当前歌单的歌曲列表
function getSongId() {
    listSongDetail(songListId.value)
        .then((res) => {
            // 关联记录数组现随 R 一起返回
            for (const item of res.data || []) {
                getSongList(item.songId)
            }
            songStore.setListOfSongs(songLists.value)
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 根据歌曲id获取歌曲信息
function getSongList(id: number) {
    songOfSongId(id)
        .then((res) => {
            songLists.value.push(res.data)
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 获取歌单评分
function getRank(id: string) {
    getRankOfSongListId(id)
        .then((res) => {
            average.value = (res.data || 0) / 2
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 提交评分
function setRank() {
    if (loginIn.value) {
        const params = new URLSearchParams()
        params.append('songListId', songListId.value)
        // 不再传 consumerId：评分人身份由后端从令牌取
        params.append('score', String(rank.value * 2))
        submitRank(params)
            .then((res) => {
                if (res.code == 20000 || res.success === true) {
                    notify(res.message || '评分成功', 'success')
                    getRank(songListId.value)
                } else {
                    notify(res.message || '评分失败', 'error')
                }
            })
            .catch(() => {
                notify('您已经评价过啦', 'error')
            })
    } else {
        rank.value = 0
        notify('请先登录', 'warning')
    }
}

getSongId()
getRank(songListId.value)
</script>

<style lang="scss" scoped>
@import '../assets/css/song-list-album.scss';
</style>
