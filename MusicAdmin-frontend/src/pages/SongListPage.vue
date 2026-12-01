<!--
 * 歌单列表页面
-->
<template>
    <div class="table">
        <div class="container">
            <div class="handle-box">
                <el-input v-model="select_word" placeholder="筛选关键字" class="handle-input"></el-input>
                <br><br>
                <el-button type="danger" size="small" style="font-size: 14px;" @click="delAll"><i class="iconfont icon-delete-button" style="font-size: 15px"></i> 批量删除</el-button>
                <el-button type="success" size="small" style="font-size: 14px;" @click="centerDialogVisible = true"><i class="iconfont icon-add-button" style="font-size: 15px"></i> 添加歌单</el-button>
            </div>
        </div>
        <el-table border style="width:100%" height="680px" :data="tableData" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="40"></el-table-column>
            <el-table-column label="歌单图片" width="130" align="center">
                <template #default="scope">
                    <div class="songList-img">
                        <img :src="getUrl(scope.row.pic)" style="width:100%"/>
                    </div>
                    <el-upload :action="uploadUrl(scope.row.id)" :headers="uploadHeaders()" :before-upload="beforeAvatorUpload"
                        :on-success="handleAvatorSuccess">
                        <el-button style="font-size: 14px;" size="small" type="success"><i class="iconfont icon-refresh-button" style="font-size: 15px"></i> 更换</el-button>
                    </el-upload>
                </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" width="120" align="center"></el-table-column>
            <el-table-column label="简介">
                <template #default="scope">
                    <p style="height:100px;overflow:scroll">{{scope.row.introduction}}</p>
                </template>
            </el-table-column>
            <el-table-column prop="style" label="风格" width="120" align="center"></el-table-column>
            <el-table-column label="操作" width="520" align="center">
                <template #default="scope">
                    <el-button style="font-size: 14px;" size="small" type="warning" @click="songEdit(scope.row.id)"><i class="iconfont icon-song-manage-button" style="font-size: 15px"></i> 歌曲管理</el-button>
                    <el-button style="font-size: 14px;" size="small" @click="getComment(scope.row.id)"><i class="iconfont icon-talk-button" style="font-size: 15px"></i> 评论</el-button>
                    <el-button style="font-size: 14px;" size="small" type="success" @click="handleEdit(scope.row)"><i class="iconfont icon-edit-button" style="font-size: 15px"></i> 编辑</el-button>
                    <el-button style="font-size: 14px;" size="small" type="danger" @click="handleDelete(scope.row.id)"><i class="iconfont icon-delete-button" style="font-size: 14px"></i> 删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <div class="pagination">
            <el-pagination
                background
                layout = "total, sizes, prev, pager, next, jumper"
                :current-page="currentPage"
                :page-size="pageSize"
                :total="total"
                :page-sizes="[5, 10, 20, 50]"
                @current-change="handleCurrentChange"
                @size-change="handleSizeChange"
                >
            </el-pagination>
        </div>

        <el-dialog title="添加歌单" v-model="centerDialogVisible" width="400px" center>
            <el-form :model="registerForm" ref="registerFormRef" label-width="80px">
                <el-form-item prop="title" label="标题" size="mini">
                    <el-input v-model="registerForm.title" placeholder="标题"></el-input>
                </el-form-item>
                <el-form-item prop="introduction" label="简介" size="mini">
                    <el-input v-model="registerForm.introduction" placeholder="简介" type="textarea"></el-input>
                </el-form-item>

                <el-form-item prop="style" label="风格" size="mini">
                    <el-select v-model="registerForm.style" placeholder="风格">
                        <el-option key="华语" label="华语" value="华语"></el-option>
                        <el-option key="粤语" label="粤语" value="粤语"></el-option>
                        <el-option key="欧美" label="欧美" value="欧美"></el-option>
                        <el-option key="日韩" label="日韩" value="日韩"></el-option>
                        <el-option key="轻音乐" label="轻音乐" value="轻音乐"></el-option>
                        <el-option key="BGM" label="BGM" value="BGM"></el-option>
                        <el-option key="乐器" label="乐器" value="乐器"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button size="mini" @click="centerDialogVisible = false">取消</el-button>
                <el-button size="mini" @click="addSongList">确定</el-button>
            </template>
        </el-dialog>

        <el-dialog title="修改歌单" v-model="editVisible" width="400px" center>
            <el-form :model="form" ref="formRef" label-width="80px">
                <el-form-item prop="title" label="标题" size="mini">
                    <el-input v-model="form.title" placeholder="标题"></el-input>
                </el-form-item>
                <el-form-item prop="introduction" label="简介" size="mini">
                    <el-input v-model="form.introduction" placeholder="简介" type="textarea"></el-input>
                </el-form-item>
                <el-form-item prop="style" label="风格" size="mini">
                    <el-select v-model="form.style" placeholder="风格">
                        <el-option key="华语" label="华语" value="华语"></el-option>
                        <el-option key="粤语" label="粤语" value="粤语"></el-option>
                        <el-option key="欧美" label="欧美" value="欧美"></el-option>
                        <el-option key="日韩" label="日韩" value="日韩"></el-option>
                        <el-option key="轻音乐" label="轻音乐" value="轻音乐"></el-option>
                        <el-option key="BGM" label="BGM" value="BGM"></el-option>
                        <el-option key="乐器" label="乐器" value="乐器"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button size="mini" @click="editVisible = false">取消</el-button>
                <el-button size="mini" @click="editSave">确定</el-button>
            </template>
        </el-dialog>

        <el-dialog title="删除歌单" v-model="delVisible" width="300px" center>
            <div align="center">删除不可恢复，是否确定删除？</div>
            <template #footer>
                <el-button size="mini" @click="delVisible = false">取消</el-button>
                <el-button size="mini" @click="deleteRow">确定</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { FormInstance } from 'element-plus'
import { delSongList, getSongListByPage, setSongList, updateSongList } from '@/api'
import { API_HOST } from '@/api/http'
import { beforeAvatorUpload, errorMessage, getUrl, notify } from '@/utils/common'
import type { SongList } from '@/types'

const router = useRouter()

const centerDialogVisible = ref(false)
const editVisible = ref(false)
const delVisible = ref(false)

const registerFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

const registerForm = reactive({
    title: '',
    introduction: '',
    style: ''
})

const form = reactive({
    id: '' as number | string,
    title: '',
    introduction: '',
    style: ''
})

const tableData = ref<SongList[]>([])
const select_word = ref('')
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)
const idx = ref(-1)
const multipleSelection = ref<SongList[]>([])

// 获取当前页
function handleCurrentChange(val: number): void {
    currentPage.value = val
    getData()
}

// 改变每页大小
function handleSizeChange(val: number): void {
    pageSize.value = val
    currentPage.value = 1
    getData()
}

// 查询所有歌单（服务端分页）
function getData(): void {
    getSongListByPage(currentPage.value, pageSize.value).then((res) => {
        if (res.code === 20000 || res.success === true) {
            tableData.value = res.data.list
            total.value = res.data.total
        } else {
            notify(res.message || '获取歌单列表失败', 'error')
        }
    })
}

// 添加歌单
async function addSongList(): Promise<void> {
    if (registerFormRef.value) {
        try {
            await registerFormRef.value.validate()
        } catch {
            return
        }
    }
    const params = new URLSearchParams()
    params.append('title', registerForm.title)
    params.append('pic', '/img/songListPic/123.jpg')
    params.append('introduction', registerForm.introduction)
    params.append('style', registerForm.style)

    setSongList(params)
        .then((res) => {
            if (res.code == 20000 || res.success === true) {
                getData()
                notify(res.message || '添加成功', 'success')
                centerDialogVisible.value = false
            } else {
                notify(res.message || '添加失败', 'error')
            }
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 弹出编辑页面
function handleEdit(row: SongList): void {
    editVisible.value = true
    form.id = row.id
    form.title = row.title
    form.introduction = row.introduction
    form.style = row.style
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
    params.append('title', form.title)
    params.append('introduction', form.introduction)
    params.append('style', form.style)

    updateSongList(form.id, params)
        .then((res) => {
            if (res.code == 20000 || res.success === true) {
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
    return `${API_HOST}/song-lists/${id}/picture`
}

function handleAvatorSuccess(res: { code: number; success?: boolean; message?: string }): void {
    if (res.code == 20000 || res.success === true) {
        getData()
        notify('上传成功', 'success')
    } else {
        notify(res.message || '上传失败', 'error')
    }
}

// 删除一个歌单
function deleteRow(): void {
    delSongList(idx.value)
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

function handleSelectionChange(val: SongList[]): void {
    multipleSelection.value = val
}

function delAll(): void {
    for (const item of multipleSelection.value) {
        handleDelete(item.id)
        deleteRow()
    }
    multipleSelection.value = []
}

// 转向歌曲管理页面
function songEdit(id: number): void {
    router.push({ path: '/ListSong', query: { id } })
}

// 转向该歌单的评论列表
function getComment(id: number): void {
    router.push({ path: '/Comment', query: { id } })
}

onMounted(() => {
    getData()
})
</script>

<style scoped>
    .handle-box{
        margin-bottom: 20px;
    }
    .songList-img{
        width: 100%;
        height: 100px;
        border-radius: 5px;
        margin-bottom: 5px;
        overflow: hidden;
    }
    .handle-input{
        width: 300px;
        display: inline-block;
    }
    .pagination{
        display: flex;
        justify-content: center;
    }
</style>
