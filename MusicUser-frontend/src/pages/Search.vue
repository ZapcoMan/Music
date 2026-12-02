<!--
 * 搜索歌曲
-->
<template>
    <div class="search">
        <!-- 搜索历史 -->
        <div class="search-history" v-if="showHistory && historyKeywords.length > 0">
            <div class="history-header">
                <span class="history-title">搜索历史</span>
                <span class="clear-btn" @click="handleClearHistory">清空</span>
            </div>
            <div class="history-tags">
                <el-tag
                    v-for="keyword in historyKeywords"
                    :key="keyword"
                    class="history-tag"
                    @click="handleSearchByKeyword(keyword)">
                    {{ keyword }}
                </el-tag>
            </div>
        </div>

        <nav class="searchList-nav" ref="change">
            <span :class="{isActive: toggle=='Songs'}" @click="handleChangeView('Songs')">歌曲</span>
            <span :class="{isActive: toggle=='SongLists'}" @click="handleChangeView('SongLists')">歌单</span>
        </nav>
        <component :is="currentView"></component>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, type Component } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getRecentSearchKeywords, clearSearchHistory } from '../api/index'
import { useUserStore } from '../store/user'
import { usePlayer } from '../composables/usePlayer'
import { notify, errorMessage } from '../utils/common'
import SearchSongs from '../components/search/SearchSongs.vue'
import SearchSongLists from '../components/search/SearchSongLists.vue'

const router = useRouter()
const userStore = useUserStore()
const { getSong } = usePlayer()

const toggle = ref('Songs') // 当前激活的 tab
const currentView = ref<Component>(SearchSongs) // 当前显示的组件
const historyKeywords = ref<string[]>([]) // 搜索历史
const showHistory = ref(true)

// 切换组件
function handleChangeView(component: 'Songs' | 'SongLists') {
    currentView.value = component === 'Songs' ? SearchSongs : SearchSongLists
    toggle.value = component
}

// 加载搜索历史
function loadSearchHistory() {
    const userId = userStore.userId
    if (userId) {
        getRecentSearchKeywords(10)
            .then((res) => {
                // 载荷在 R.data 里。原先把整个信封赋给数组，
                // v-for 遍历对象时取到的是 success/code/message/data 这几个值
                historyKeywords.value = res.data || []
            })
            .catch((err) => {
                console.error('加载搜索历史失败:', err)
                notify(errorMessage(err), 'error')
            })
    }
}

// 通过关键词搜索
function handleSearchByKeyword(keyword: string) {
    showHistory.value = false
    // getSong 依赖 $route.query.keywords，先写路由再取结果
    router
        .replace({ path: '/search', query: { keywords: keyword } })
        .then(() => {
            getSong()
        })
        .catch(() => {
            getSong()
        })
}

// 清空搜索历史
function handleClearHistory() {
    const userId = userStore.userId
    if (userId) {
        clearSearchHistory()
            .then((res) => {
                // 该接口返回 R<Boolean>，业务失败也走 200
                if (res.code == 20000 || res.success === true) {
                    historyKeywords.value = []
                    ElMessage.success(res.message || '清空成功')
                } else {
                    ElMessage.error(res.message || '清空失败')
                }
            })
            .catch((err) => {
                ElMessage.error(errorMessage(err))
            })
    }
}

onMounted(() => {
    loadSearchHistory()
})
</script>

<style lang="scss" scoped>
@import '../assets/css/search.scss';

.search-history {
    padding: 20px;
    background: #fff;
    margin-bottom: 10px;
    border-radius: 4px;

    .history-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;

        .history-title {
            font-size: 16px;
            font-weight: bold;
            color: #333;
        }

        .clear-btn {
            font-size: 14px;
            color: #999;
            cursor: pointer;

            &:hover {
                color: #666;
            }
        }
    }

    .history-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;

        .history-tag {
            cursor: pointer;
            transition: all 0.3s;

            &:hover {
                transform: translateY(-2px);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            }
        }
    }
}
</style>
