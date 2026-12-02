<!--
 * 歌曲列表
-->
<template>
    <div class="song-list">
        <ul class="song-list-header">
            <li v-for="item in songStyle" :key="item.name" @click="handleChangeView(item.name)"
                :class="{active: item.name==activeName}">
                {{item.name}}
            </li>
        </ul>
        <div>
            <content-list :contentList="pagedData"></content-list>
            <div class="pagination">
                <el-pagination @current-change="handleCurrentChange" background layout="total,prev,pager,next"
                        :current-page="currentPage" :page-size="pageSize" :total="albumDatas.length">
                </el-pagination>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import ContentList from '../components/ContentList.vue'
import { getAllSongList, getSongListOfLikeStyle } from '../api/index'
import { songStyle } from '../assets/data/songList'
import type { SongList } from '../types'

const albumDatas = ref<SongList[]>([]) // 歌单数据
const pageSize = ref(15) // 页面大小，一页有15条数据
const currentPage = ref(1) // 当前页，默认第一页
const activeName = ref('全部歌单') // 当前风格

// 计算当前表格中的数据
const pagedData = computed(() =>
    albumDatas.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
)

function getSongList() {
    getAllSongList().then((res) => {
        currentPage.value = 1
        albumDatas.value = res.data || []
    })
}

// 获取当前页
function handleCurrentChange(val: number) {
    currentPage.value = val
}

// 根据style显示对应的歌单
function handleChangeView(name: string) {
    activeName.value = name
    albumDatas.value = []
    if (name == '全部歌单') {
        getSongList()
    } else {
        goSongListOfStyle(name)
    }
}

// 根据style查询对应的歌单
function goSongListOfStyle(style: string) {
    getSongListOfLikeStyle(style).then((res) => {
        currentPage.value = 1
        albumDatas.value = res.data || []
    })
}

onMounted(() => {
    getSongList()
})
</script>

<style lang="scss" scoped>
@import '../assets/css/song-list.scss';
</style>
