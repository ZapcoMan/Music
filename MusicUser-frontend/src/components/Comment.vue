<!--
 * 评论
-->
<template>
  <div>
    <div class="comment">
      <div style="width: 100%; text-align: center">
        <i class="iconfont icon-r-team" style="font-size: 36px"></i>
        <b style="font-size: 24px"> 评论</b>
      </div>
      <div class="comment-msg">
        <div class="comment-img">
          <img :src="attachImageUrl(avator)"/>
        </div>
        <el-input
          class="comment-input"
          type="textarea"
          :rows="2"
          placeholder="请输入内容"
          v-model="textarea"
        >
        </el-input>
      </div>
      <el-button type="primary" class="sub-btn" @click="postComment" style="font-size: 20px"
      ><i class="iconfont icon-r-yes" style="font-size: 22px"></i> 评论
      </el-button
      >
    </div>

    <div class="tag-group">
      <span class="tag-group__title">精选评论：</span>
      <el-tag
        v-for="word in featuredComment" :key="word" type="info"
        effect="plain">
        {{ word }}
      </el-tag>
    </div>
    <p>精彩评论：共{{ commentList.length }}条评论</p>
    <ul class="popular" v-for="(item, index) in commentList" :key="item.id">
      <li>
        <div class="popular-img">
          <img :src="attachImageUrl(userPic[index])"/>
        </div>
        <div class="popular-msg">
          <ul>
            <li class="name">{{ userName[index] }}</li>
            <li class="time">{{ item.createTime }}</li>
            <li class="content">{{ item.content }}</li>
          </ul>
        </div>
        <div
          class="up"
          @click="postUp(item.id, $event)"
        >
          <svg class="icon">
            <use xlink:href="#icon-zan"></use>
          </svg>
          {{ item.up }}
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  setComment,
  setLike,
  getAllComment,
  getUserOfId,
  getfeaturedComment as fetchFeaturedComment
} from '../api/index'
import { useConfigureStore } from '../store/configure'
import { useUserStore } from '../store/user'
import { attachImageUrl, notify, errorMessage } from '../utils/common'
import type { Comment } from '../types'

const props = withDefaults(
  defineProps<{
    playId?: number | string | null
    type?: number | string
  }>(),
  {
    playId: null,
    type: 0
  }
)

const configureStore = useConfigureStore()
const userStore = useUserStore()

const loginIn = computed(() => configureStore.loginIn)
const userId = computed(() => userStore.userId)
const avator = computed(() => userStore.avator)

const textarea = ref('') // 存放输入的评论内容
const commentList = ref<Comment[]>([]) // 存放评论列表
const userPic = ref<string[]>([]) // 用户的头像
const userName = ref<string[]>([]) // 用户的昵称
const featuredComment = ref<string[]>([]) // 精选评论

// 提交评论
function postComment() {
  if (loginIn.value) {
    const params = new URLSearchParams()
    if (props.type == 0) {
      params.append('songId', String(props.playId))
    } else {
      params.append('songListId', String(props.playId))
    }
    params.append('userId', String(userId.value))
    params.append('type', String(props.type))
    params.append('content', textarea.value)
    setComment(params)
      .then((res) => {
        if (res.code == 20000 || res.success === true) {
          notify(res.message || '评论成功', 'success')
          textarea.value = ''
          getComment()
        } else {
          notify(res.message || '评论失败', 'error')
        }
      })
      .catch(() => {
        notify('评论失败', 'error')
      })
  } else {
    notify('请先登录', 'warning')
  }
}

// 评论列表
function getComment() {
  getAllComment(props.type, props.playId as number | string)
    .then((res) => {
      // 后端统一返回 R 后，评论数组在 res.data
      const list = res.data || []
      commentList.value = list
      for (const item of list) {
        getUsers(item.userId)
      }
    })
    .catch(() => {
      notify('评论加载失败', 'error')
    })
}

// 获取用户的头像和昵称
function getUsers(id: number) {
  getUserOfId(id)
    .then((res) => {
      // GET /consumers/{id} 返回 R<ConsumerPublicVo>，已注销账号 data 为 null，需容错
      const publicInfo = res.data
      userPic.value.push(publicInfo?.avator || '')
      userName.value.push(publicInfo?.username || '已注销用户')
    })
    .catch(() => {
      notify('出错了', 'error')
    })
}

// 精选评论：只有歌单评论（type=1）才有后端高频词端点
function loadFeaturedComment() {
  fetchFeaturedComment(props.playId as number | string)
    .then((res) => {
      featuredComment.value = res.data
    })
    .catch((err) => {
      notify(errorMessage(err) || '精选评论加载失败', 'error')
    })
}

// 给某一个评论点赞
function postUp(id: number, e: MouseEvent) {
  if (loginIn.value) {
    // 只把评论 id 放进路径：点赞数由服务端按当前值原子自增
    setLike(id)
      .then((res) => {
        if (res.code == 20000 || res.success === true) {
          const el = e.currentTarget as HTMLElement
          const svg = el.children[0] as HTMLElement | undefined
          if (svg) {
            svg.style.color = '#2796cd'
          }
          getComment()
        } else {
          notify(res.message || '点赞失败', 'error')
        }
      })
      .catch(() => {
        notify('点赞失败', 'error')
      })
  } else {
    notify('请先登录', 'warning')
  }
}

onMounted(() => {
  getComment()
  if (props.type == 1) {
    loadFeaturedComment()
  }
})
</script>

<style lang="scss" scoped>
@import "../assets/css/comment.scss";
</style>
