<!--
 * 歌手
-->
<template>
    <div class="singer">
        <ul class="singer-header">
            <li v-for="item in singerStyle" :key="item.name" @click="handleChangeView(item)"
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
import { getAllSinger, getSingerOfSex } from '../api/index'
import { singerStyle, type SingerStyle } from '../assets/data/singer'
import type { Singer } from '../types'

const albumDatas = ref<Singer[]>([]) // 歌手数据
const pageSize = ref(15) // 页面大小，一页有15条数据
const currentPage = ref(1) // 当前页，默认第一页
const activeName = ref('全部歌手') // 当前风格

// 计算当前表格中的数据
const pagedData = computed(() =>
    albumDatas.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
)

function getSingerList() {
    getAllSinger().then((res) => {
        currentPage.value = 1
        albumDatas.value = res.data || []
    })
}

// 获取当前页
function handleCurrentChange(val: number) {
    currentPage.value = val
}

// 根据类型显示对应的歌手
function handleChangeView(item: SingerStyle) {
    activeName.value = item.name
    albumDatas.value = []
    if (item.name == '全部歌手') {
        getSingerList()
    } else {
        getSingerOfSex(item.type).then((res) => {
            currentPage.value = 1
            albumDatas.value = res.data || []
        })
    }
}

onMounted(() => {
    getSingerList()
})
</script>

<style lang="scss" scoped>
@import '../assets/css/singer.scss';
</style>
