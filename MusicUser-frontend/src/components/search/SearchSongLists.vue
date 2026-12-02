<!--
 * 搜索歌曲列表
-->
<template>
    <div class="search-song-Lists">
       <content-list :contentList="albumDatas"></content-list>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getSongListOfLikeTitle, recordSearchHistory } from '../../api/index'
import { useUserStore } from '../../store/user'
import { notify, errorMessage } from '../../utils/common'
import ContentList from '../ContentList.vue'
import type { SongList } from '../../types'

const route = useRoute()
const userStore = useUserStore()

const albumDatas = ref<SongList[]>([])

function getSearchList() {
    const keywords = route.query.keywords as string | undefined
    if (!keywords) {
        notify('您输入的内容为空', 'warning')
    } else {
        getSongListOfLikeTitle(keywords)
            .then((res) => {
                // 歌单数组现随 R 一起返回；判空要看 data
                const list = res.data || []
                if (list.length) {
                    albumDatas.value = list
                } else {
                    notify('暂无该歌曲内容', 'warning')
                }
            })
            .catch((err) => {
                console.error(err)
                notify(errorMessage(err), 'error')
            })

        // 记录搜索历史
        if (userStore.userId) {
            recordSearchHistory({
                userId: userStore.userId,
                keywords,
                searchType: 2 // 2表示歌单搜索
            }).catch((err) => {
                console.error('记录搜索历史失败:', err)
            })
        }
    }
}

onMounted(() => {
    getSearchList()
})
</script>

<style lang="scss" scoped>
@import '../../assets/css/search-song-lists.scss';
</style>
