<!--
 * 首页
-->
<template>
  <div class="home">
    <swiper/>
    <div class="section" v-for="item in songsList" :key="item.name">
      <div class="section-title"><i :class="item.icon" style="font-size: 34px;"></i>
        <b style="font-size: 32px;">
          {{ item.name }}
        </b>
      </div>
      <content-list :contentList="item.list"></content-list>
    </div>

    <div v-if="loginIn">
      <!-- 如果 condition 为真，渲染这个 div -->
      <div class="section" v-for="item in recommendedsongsList" :key="item.name">
        <div class="section-title"><i :class="item.icon" style="font-size: 34px;"></i>
          <b style="font-size: 32px;">
            {{ item.name }}
          </b>
          <el-tag type="success" size="small" style="margin-left: 10px;">智能推荐</el-tag>
        </div>
        <el-table
          :data="tableData"
          stripe
          style="width: 100%">
          <el-table-column
            prop="name"
            label="歌曲名字"
            width="350">
          </el-table-column>
          <el-table-column
            prop="introduction"
            label="简介"
            width="250">
          </el-table-column>
          <el-table-column
            label="标签"
            width="120">
            <template #default="scope">
              <el-tag v-if="isNewSong(scope.row.createTime)"
                      type="success" size="small">
                🎵 新歌
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            width="200">
            <template #default="scope">
              <el-button
                size="small"
                type="primary"
                @click="playSong(scope.row)">
                播放
              </el-button>
              <el-button
                size="small"
                type="success"
                @click="collectSong(scope.row)">
                收藏
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import Swiper from '../components/Swiper.vue'
import ContentList from '../components/ContentList.vue'
import { getAllSinger, getAllSongList, getRecommendedsongsList as fetchRecommendedSongsList, setCollect } from '../api/index'
import { useConfigureStore } from '../store/configure'
import { useUserStore } from '../store/user'
import { usePlayer } from '../composables/usePlayer'
import { notify, errorMessage } from '../utils/common'
import type { Song, TempAlbum } from '../types'

const configureStore = useConfigureStore()
const userStore = useUserStore()
const { toplay } = usePlayer()

const loginIn = computed(() => configureStore.loginIn)
const userId = computed(() => userStore.userId)

const songsList = ref<Array<{ name: string; list: TempAlbum[]; icon: string }>>([
  { name: '歌单', list: [], icon: 'iconfont icon-r-list' },
  { name: '歌手', list: [], icon: 'iconfont icon-r-love' }
])
const recommendedsongsList = ref<Array<{ name: string; list: TempAlbum[]; icon: string }>>([
  { name: '推荐歌曲', list: [], icon: 'iconfont icon-r-list' }
])
const tableData = ref<Song[]>([])

// 统一把失败原因转成可读文案（axios 拦截器已把错误归一为 err.userMessage）
function showRequestError(e: unknown) {
  ElMessage({
    showClose: true,
    message: errorMessage(e),
    type: 'error',
    duration: 5000
  })
}

function getSongList() {
  // 获取前十条歌单
  getAllSongList()
    .then((res) => {
      songsList.value[0].list = (res.data || []).slice(0, 10)
    })
    .catch((e) => showRequestError(e))
}

function getSinger() {
  // 获取前十名歌手
  getAllSinger()
    .then((res) => {
      songsList.value[1].list = (res.data || []).slice(0, 10)
    })
    .catch((e) => showRequestError(e))
}

function getRecommendedsongsList() {
  // 不再从 sessionStorage 取 userId 传参：推荐结果属于谁由令牌决定
  fetchRecommendedSongsList()
    .then((res) => {
      if (res.code === 20000 || res.success === true) {
        tableData.value = res.data
        notify(`为您智能推荐 ${res.data.length} 首歌曲`, 'success')
      } else {
        ElMessage({
          showClose: true,
          message: res.message || '获取推荐歌曲失败',
          type: 'error',
          duration: 5000
        })
      }
    })
    .catch((e) => showRequestError(e))
}

// 播放歌曲
function playSong(song: Song) {
  configureStore.setShowAside(true)
  toplay(song.id, song.url, song.pic, 0, song.name, song.lyric)
  notify(`正在播放: ${song.name}`, 'success')
}

// 收藏歌曲
function collectSong(song: Song) {
  if (!loginIn.value) {
    notify('请先登录', 'warning')
    return
  }

  const params = new URLSearchParams()
  params.append('userId', String(userId.value))
  params.append('type', '0') // 0=歌曲
  params.append('songId', String(song.id))

  setCollect(params)
    .then((res) => {
      if (res.code === 20000 || res.success === true) {
        notify('收藏成功', 'success')
      } else {
        notify(res.message || '收藏失败', 'error')
      }
    })
    .catch(() => {
      notify('收藏失败', 'error')
    })
}

// 判断是否为新歌（30天内）
function isNewSong(createTime: string | undefined) {
  if (!createTime) return false
  const now = new Date().getTime()
  const create = new Date(createTime).getTime()
  const days = (now - create) / (1000 * 60 * 60 * 24)
  return days <= 30
}

getSongList()
getSinger()
getRecommendedsongsList()
</script>

<style lang="scss" scoped>
@import "../assets/css/home.scss";
</style>
