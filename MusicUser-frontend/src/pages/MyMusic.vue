<!--
 * 我的音乐
-->
<template>
    <div class="my-music">
        <div class="album-slide">
            <div class="album-img">
                <img :src="attachImageUrl(avator)">
            </div>
            <ul class="album-info">
                <li>昵称:{{username}}</li>
                <li>性别:{{userSex}}</li>
                <li>生日：{{birth}}</li>
                <li>故乡：{{location}}</li>
            </ul>
        </div>
        <div class="album-content">
            <div class="album-title">
                个性签名：{{introduction}}
            </div>
            <div class="songs-body">
                <album-content :songList="collectList">
                    <template #title>我的收藏</template>
                </album-content>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getMyProfile, getCollectOfUserId, songOfSongId } from '../api/index'
import { attachImageUrl, notify, errorMessage, attachBirth } from '../utils/common'
import AlbumContent from '../components/AlbumContent.vue'
import type { Song, CollectionRow } from '../types'

const avator = ref('') // 用户头像
const username = ref('') // 昵称
const userSex = ref('') // 性别
const birth = ref('') // 生日
const location = ref('') // 故乡
const introduction = ref('') // 签名
const collection = ref<CollectionRow[]>([]) // 收藏的歌曲列表
const collectList = ref<Song[]>([]) // 收藏的歌曲列表（带歌曲详情）

function getMsg() {
    // 本人资料走 /consumers/profile：身份取自令牌，不再按 id 查询
    getMyProfile()
        .then((res) => {
            const me = res.data
            avator.value = me.avator
            username.value = me.username
            if (me.sex == 0) {
                userSex.value = '女'
            } else if (me.sex == 1) {
                userSex.value = '男'
            }
            birth.value = attachBirth(me.birth)
            location.value = me.location
            introduction.value = me.introduction
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 获取我的收藏列表
function getCollection() {
    getCollectOfUserId()
        .then((res) => {
            // 收藏数组现随 R 一起返回，本体在 res.data
            collection.value = res.data || []
            // 通过歌曲id获取歌曲信息
            for (const item of collection.value) {
                getSongsOfIds(item.songId)
            }
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 通过歌曲id获取歌曲信息
function getSongsOfIds(id: number) {
    songOfSongId(id)
        .then((res) => {
            collectList.value.push(res.data)
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

onMounted(() => {
    getMsg()
    getCollection()
})
</script>

<style lang="scss" scoped>
@import '../assets/css/my-music.scss';
</style>
