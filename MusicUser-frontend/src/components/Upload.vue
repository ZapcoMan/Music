<!--
 * 上传
-->
<template>
    <div class="upload">
        <p class="title">修改头像</p>
        <hr/>
        <div class="section">
            <el-upload drag :action="uploadUrl()" :headers="uploadHeaders" :show-file-list="false" :on-success="handleAvatorSuccess"
                :before-upload="beforeAvatorUpload">
                <i class="el-icon-upload"></i>
                <div>
                    将文件拖到此处，或<span style="color:blue">修改头像</span>
                </div>
                <template #tip>
                    <div>只能上传jpg/png文件，且不能超过10MB</div>
                </template>
            </el-upload>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { API_HOST } from '../api/http'
import { useUserStore } from '../store/user'
import { notify } from '../utils/common'
import type { R } from '../types'

const userStore = useUserStore()

const userId = computed(() => userStore.userId)

// el-upload 走原生 XHR，不经过 axios 请求拦截器，需自行携带 Token
const uploadHeaders = computed(() => ({ Authorization: localStorage.getItem('userToken') || '' }))

// 上传地址
function uploadUrl() {
    return `${API_HOST}/consumers/${userStore.userId}/avatar`
}

// 上传成功
function handleAvatorSuccess(res: R<{ avator: string }>) {
    if (res.code == 20000 || res.success === true) {
        userStore.setAvator(res.data.avator)
        notify(res.message || '修改成功', 'success')
    } else {
        notify(res.message || '修改失败', 'error')
    }
}

// 上传之前的校验
function beforeAvatorUpload(file: File) {
    const isJPG = file.type == 'image/jpeg'
    const isLt10M = file.size / 1024 / 1024 < 10
    if (!isJPG) {
        notify('上传头像图片只能是JPG格式', 'error')
        return false
    }
    if (!isLt10M) {
        notify('上传头像图片不能大于10MB', 'error')
        return false
    }
    return true
}
</script>

<style lang="scss" scoped>
@import '../assets/css/upload.scss';
</style>
