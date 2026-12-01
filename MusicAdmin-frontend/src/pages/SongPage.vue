<!--
 * 歌曲页面
 *
 * @Author: ShanZhu
 * @Date: 2023-11-26
-->
<template>
    <div class="table">
        <div class="crumbs" style="padding: 20px 0 5px 20px">
            <i class="iconfont icon-song-manage-button" style="font-size: 15px">
                歌曲信息</i
            >
        </div>
        <div class="container">
            <div class="handle-box">
                <el-input
                    v-model="select_word"
                    placeholder="请输入歌曲名"
                    class="handle-input"
                ></el-input
                ><br /><br />
                <el-button type="danger" size="small" style="font-size: 14px" @click="delAll"
                    ><i
                        class="iconfont icon-delete-button"
                        style="font-size: 15px"
                    ></i>
                    批量删除</el-button
                >
                <el-button
                    type="primary"
                    size="small"
                    style="font-size: 14px"
                    @click="centerDialogVisible = true"
                    ><i class="iconfont icon-add-button" style="font-size: 15px"></i>
                    添加歌曲</el-button
                >
            </div>
        </div>
        <el-table
            border
            style="width: 100%"
            height="680px"
            :data="pagedData"
            @selection-change="handleSelectionChange"
        >
            <el-table-column type="selection" width="40"></el-table-column>
            <el-table-column label="歌曲图片" width="110" align="center">
                <template #default="scope">
                    <div class="song-img">
                        <img :src="getUrl(scope.row.pic)" style="width: 100%" />
                    </div>
                    <div
                        class="play"
                        @click="setSongUrl(scope.row.url, scope.row.name)"
                    >
                        <div v-if="toggle == scope.row.name">
                            <svg class="icon">
                                <use xlink:href="#icon-zanting"></use>
                            </svg>
                        </div>
                        <div v-if="toggle != scope.row.name">
                            <svg class="icon">
                                <use xlink:href="#icon-bofanganniu"></use>
                            </svg>
                        </div>
                    </div>
                </template>
            </el-table-column>
            <el-table-column
                prop="name"
                label="歌手-歌名"
                width="120"
                align="center"
            ></el-table-column>
            <el-table-column
                prop="introduction"
                label="专辑"
                width="150"
                align="center"
            ></el-table-column>
            <el-table-column label="歌词" align="center">
                <template #default="scope">
                    <ul style="height: 100px; overflow: scroll">
                        <li
                            v-for="(item, index) in parseLyric(scope.row.lyric)"
                            :key="index"
                        >
                            {{ item }}
                        </li>
                    </ul>
                </template>
            </el-table-column>
            <el-table-column label="资源更新" align="center" width="100">
                <template #default="scope">
                    <el-upload
                        :action="uploadUrl(scope.row.id)" :headers="uploadHeaders()"
                        :before-upload="beforeAvatorUpload"
                        :on-success="handleAvatorSuccess"
                    >
                        <el-button size="mini">更新图片</el-button>
                    </el-upload>
                    <br />
                    <el-upload
                        :action="uploadSongUrl(scope.row.id)" :headers="uploadHeaders()"
                        :before-upload="beforeSongUpload"
                        :on-success="handleSongSuccess"
                    >
                        <el-button size="mini">更新歌曲</el-button>
                    </el-upload>
                </template>
            </el-table-column>

            <el-table-column label="操作" width="250" align="center" fixed="right">
                <template #default="scope">
                    <el-button type="success" @click="handleEdit(scope.row)" style="font-size: 18px;"
                        ><i class="iconfont icon-r-edit" style="font-size: 22px"></i> 编辑</el-button
                    >
                    <el-button
                        type="danger"
                        @click="handleDelete(scope.row.id)" style="font-size: 18px;"
                        ><i class="iconfont icon-r-add" style="font-size: 22px"></i> 删除</el-button
                    >
                </template>
            </el-table-column>
        </el-table>
        <div class="pagination">
            <el-pagination
                background
                layout="total,prev,pager,next"
                :current-page="currentPage"
                :page-size="pageSize"
                :total="tableData.length"
                @current-change="handleCurrentChange"
            >
            </el-pagination>
        </div>

        <el-dialog
            title="添加歌曲"
            v-model="centerDialogVisible"
            width="400px"
            center
        >
            <el-form
                :model="registerForm"
                label-width="80px"
                action=""
                id="tf"
            >
                <div>
                    <label>歌曲上传</label>
                    <input type="file" name="file" />
                </div>
            </el-form>
            <template #footer>
                <el-button size="mini" @click="centerDialogVisible = false"
                    >取消</el-button
                >
                <el-button size="mini" @click="addSong">确定</el-button>
            </template>
        </el-dialog>

        <el-dialog
            title="修改歌曲"
            v-model="editVisible"
            width="400px"
            center
        >
            <el-form :model="form" ref="formRef" label-width="80px">
                <el-form-item prop="name" label="歌手-歌名" size="mini">
                    <el-input
                        v-model="form.name"
                        placeholder="歌手-歌名"
                    ></el-input>
                </el-form-item>
                <el-form-item prop="introduction" label="专辑" size="mini">
                    <el-input
                        v-model="form.introduction"
                        placeholder="专辑"
                    ></el-input>
                </el-form-item>
                <el-form-item prop="lyric" label="歌词" size="mini">
                    <el-input
                        v-model="form.lyric"
                        placeholder="歌词"
                        type="textarea"
                    ></el-input>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button size="mini" @click="editVisible = false"
                    >取消</el-button
                >
                <el-button size="mini" @click="editSave">确定</el-button>
            </template>
        </el-dialog>

        <el-dialog
            title="删除歌曲"
            v-model="delVisible"
            width="300px"
            center
        >
            <div align="center">删除不可恢复，是否确定删除？</div>
            <template #footer>
                <el-button size="mini" @click="delVisible = false"
                    >取消</el-button
                >
                <el-button size="mini" @click="deleteRow">确定</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { ElMessage, type FormInstance } from 'element-plus'
import '@/assets/js/iconfont.js'
import { delSong, songOfSingerId, updateSong } from '@/api'
import { API_HOST, HOST } from '@/api/http'
import { usePlayerStore } from '@/store'
import { beforeAvatorUpload, errorMessage, getUrl, notify } from '@/utils/common'
import type { Song } from '@/types'

const route = useRoute()
const playerStore = usePlayerStore()
const { isPlay } = storeToRefs(playerStore)

const singerId = String(route.query.id ?? '')
const singerName = String(route.query.name ?? '')

const centerDialogVisible = ref(false)
const editVisible = ref(false)
const delVisible = ref(false)

const formRef = ref<FormInstance>()

const registerForm = reactive({
    name: '',
    singerName: '',
    introduction: '',
    lyric: ''
})

const form = reactive({
    id: '' as number | string,
    name: '',
    introduction: '',
    lyric: ''
})

const tableData = ref<Song[]>([])
const tempData = ref<Song[]>([])
const select_word = ref('')
const pageSize = ref(5)
const currentPage = ref(1)
const idx = ref(-1)
const multipleSelection = ref<Song[]>([])
const toggle = ref<string | boolean>(false)

// 计算当前搜索结果表里的数据（客户端分页）
const pagedData = computed(() =>
    tableData.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
)

watch(select_word, () => {
    if (select_word.value === '') {
        tableData.value = tempData.value
    } else {
        tableData.value = []
        for (const item of tempData.value) {
            if (item.name.includes(select_word.value)) {
                tableData.value.push(item)
            }
        }
    }
})

// 获取当前页
function handleCurrentChange(val: number): void {
    currentPage.value = val
}

// 查询该歌手的歌曲
function getData(): void {
    tempData.value = []
    tableData.value = []
    songOfSingerId(singerId).then((res) => {
        if (res.code === 20000 || res.success === true) {
            tempData.value = res.data || []
            tableData.value = res.data || []
        } else {
            notify(res.message || '获取歌曲列表失败', 'error')
        }
        currentPage.value = 1
    })
}

// 添加歌曲（文件上传走原生 XHR）
function addSong(): void {
    const formElement = document.getElementById('tf') as HTMLFormElement | null
    const form = formElement ? new FormData(formElement) : new FormData()
    form.append('singerId', singerId)
    // 原实现取 form.get('name')，但表单里只有 file input，得到的是 null，
    // 歌名被拼成 "歌手名-null"；这里改为从上传文件名取歌名（去掉扩展名）。
    const file = form.get('file')
    const fileName = file instanceof File ? file.name.replace(/\.mp3$/i, '') : ''
    form.set('name', singerName + '-' + fileName)
    if (!form.get('lyric')) {
        form.set('lyric', '[00:00:00]暂无歌词')
    }
    const req = new XMLHttpRequest()
    req.open('post', `${API_HOST}/songs`, true)
    // 原生 XHR 不经过 axios 请求拦截器，须自行携带 Token，否则鉴权后此处恒为 401
    req.setRequestHeader('Authorization', localStorage.getItem('adminToken') || '')
    req.onreadystatechange = () => {
        if (req.readyState != 4) {
            return
        }
        let payload: { code?: number; success?: boolean; message?: string } | null = null
        try {
            payload = JSON.parse(req.response)
        } catch {
            payload = null
        }
        const message = payload && payload.message
        const written = payload && (payload.code == 20000 || payload.success === true)
        if (req.status >= 200 && req.status < 300 && written) {
            getData()
            notify(message || '保存成功', 'success')
            centerDialogVisible.value = false
        } else if (req.status === 401) {
            notify('登录状态已失效，请重新登录', 'error')
        } else {
            notify(message || `保存失败（HTTP ${req.status}）`, 'error')
        }
    }
    req.send(form)
}

// 弹出编辑页面
function handleEdit(row: Song): void {
    editVisible.value = true
    form.id = row.id
    form.name = row.name
    form.introduction = row.introduction
    form.lyric = row.lyric
}

// 保存编辑页面修改的数据
async function editSave(): Promise<void> {
    if (formRef.value) {
        try {
            await formRef.value.validate()
        } catch {
            return
        }
    }
    const params = new URLSearchParams()
    params.append('name', form.name)
    params.append('introduction', form.introduction)
    params.append('lyric', form.lyric)

    updateSong(form.id, params)
        .then((res) => {
            if (res.code === 20000 || res.success === true) {
                getData()
                notify(res.message || '修改成功', 'success')
                editVisible.value = false
            } else {
                notify(res.message || '修改失败', 'error')
            }
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// el-upload 走原生 XHR，不经过 axios 请求拦截器，需自行携带 Token
function uploadHeaders(): Record<string, string> {
    return {
        Authorization: localStorage.getItem('adminToken') || ''
    }
}

function uploadUrl(id: number): string {
    return `${API_HOST}/songs/${id}/picture`
}

// 更新歌曲 url
function uploadSongUrl(id: number): string {
    return `${API_HOST}/songs/${id}/audio`
}

// 删除一名歌曲
function deleteRow(): void {
    delSong(idx.value)
        .then((res) => {
            if (res.data === true) {
                getData()
                notify('删除成功', 'success')
                delVisible.value = false
            } else {
                notify('删除失败', 'error')
            }
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

function handleDelete(id: number): void {
    idx.value = id
    delVisible.value = true
}

function handleSelectionChange(val: Song[]): void {
    multipleSelection.value = val
}

function delAll(): void {
    for (const item of multipleSelection.value) {
        handleDelete(item.id)
        deleteRow()
    }
    multipleSelection.value = []
}

// 解析歌词
function parseLyric(text: string): string[] {
    const lines = text.split('\n')
    const pattern = /\[\d{2}:\d{2}.(\d{3}|\d{2})\]/g
    const result: string[] = []
    for (const item of lines) {
        result.push(item.replace(pattern, ''))
    }
    return result
}

// 上传歌曲之前的校验
function beforeSongUpload(file: File): boolean {
    const ext = file.name.substring(file.name.lastIndexOf('.') + 1)
    if (ext != 'mp3') {
        ElMessage({
            message: '上传文件只能是mp3格式',
            type: 'error'
        })
        return false
    }
    return true
}

// 上传歌曲成功之后要做的工作
function handleSongSuccess(res: { code: number; success?: boolean; message?: string }): void {
    if (res.code == 20000 || res.success === true) {
        getData()
        notify(res.message || '上传成功', 'success')
    } else {
        notify(res.message || '上传失败', 'error')
    }
}

// 更新图片成功之后要做的工作
function handleAvatorSuccess(res: { code: number; success?: boolean; message?: string }): void {
    if (res.code == 20000 || res.success === true) {
        getData()
        notify('上传成功', 'success')
    } else {
        notify(res.message || '上传失败', 'error')
    }
}

// 切换播放歌曲
function setSongUrl(url: string, name: string): void {
    toggle.value = name
    playerStore.setUrl(HOST + url)
    if (isPlay.value) {
        playerStore.setIsPlay(false)
    } else {
        playerStore.setIsPlay(true)
    }
}

onMounted(() => {
    getData()
})

onBeforeUnmount(() => {
    playerStore.setIsPlay(false)
})
</script>

<style scoped>
.handle-box {
    margin-bottom: 20px;
}
.song-img {
    width: 100%;
    height: 80px;
    border-radius: 5px;
    margin-bottom: 5px;
    overflow: hidden;
}
.handle-input {
    width: 300px;
    display: inline-block;
}
.pagination {
    display: flex;
    justify-content: center;
}
.play {
    position: absolute;
    z-index: 100;
    width: 80px;
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    top: 18px;
    left: 15px;
}

.icon {
    width: 2em;
    height: 2em;
    color: white;
    fill: currentColor;
    overflow: hidden;
}
</style>
