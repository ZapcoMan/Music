<!--
 * 歌手管理页面
-->
<template>
    <div class="table">
        <div class="container">
            <div class="handle-box">
                <el-input
                    v-model="select_word"
                    placeholder="请输入歌手名"
                    class="handle-input"
                    clearable
                    @keyup.enter="handleSearch"
                    @clear="handleSearch"
                ></el-input>
                <el-button type="primary" size="small" @click="handleSearch">筛选</el-button>
                <br /><br />
                <el-button type="danger" size="small" style="font-size: 14px" @click="delAll"
                    ><i
                        class="iconfont icon-delete-button"
                        style="font-size: 15px"
                    ></i>
                    批量删除</el-button
                >
                <el-button
                    type="success"
                    size="small"
                    style="font-size: 14px"
                    @click="centerDialogVisible = true"
                    ><i class="iconfont icon-add-button" style="font-size: 15px"></i>
                    添加歌手</el-button
                >
            </div>
        </div>
        <el-table
            border
            style="width: 100%"
            height="680px"
            :data="tableData"
            @selection-change="handleSelectionChange"
        >
            <el-table-column type="selection" width="40"></el-table-column>
            <el-table-column label="歌手图片" width="140" align="center">
                <template #default="scope">
                    <div class="singer-img">
                        <img :src="getUrl(scope.row.pic)" style="width: 100%" />
                    </div>
                    <el-upload
                        :action="uploadUrl(scope.row.id)" :headers="uploadHeaders()"
                        :before-upload="beforeAvatorUpload"
                        :on-success="handleAvatorSuccess"
                    >
                        <el-button type="success" style="font-size: 14px;" size="small"
                            ><i
                                class="iconfont icon-refresh-button"
                                style="font-size: 15px"
                            ></i>
                             更换</el-button
                        >
                    </el-upload>
                </template>
            </el-table-column>
            <el-table-column
                prop="name"
                label="歌手"
                width="120"
                align="center"
            ></el-table-column>
            <el-table-column label="性别" width="50" align="center">
                <template #default="scope">
                    {{ changeSex(scope.row.sex) }}
                </template>
            </el-table-column>
            <el-table-column label="生日" width="120" align="center">
                <template #default="scope">
                    {{ attachBirth(scope.row.birth) }}
                </template>
            </el-table-column>
            <el-table-column
                prop="location"
                label="地区"
                width="100"
                align="center"
            ></el-table-column>
            <el-table-column label="简介">
                <template #default="scope">
                    <p style="height: 100px; overflow: scroll">
                        {{ scope.row.introduction }}
                    </p>
                </template>
            </el-table-column>
            <el-table-column
                label="操作"
                width="420"
                fixed="right"
                align="center"
            >
                <template #default="scope">
                    <el-button
                        style="font-size: 14px"
                        size="small"
                        type="warning"
                        @click="songEdit(scope.row.id, scope.row.name)"
                        ><i
                            class="iconfont icon-song-manage-button"
                            style="font-size: 15px"
                        ></i>
                        歌曲管理</el-button
                    >
                    <el-button
                        style="font-size: 14px"
                        size="small"
                        type="success"
                        @click="handleEdit(scope.row)"
                        ><i
                            class="iconfont icon-edit-button"
                            style="font-size: 15px"
                        ></i>
                        编辑</el-button
                    >
                    <el-button
                        style="font-size: 14px"
                        size="small"
                        type="danger"
                        @click="handleDelete(scope.row.id)"
                        ><i
                            class="iconfont icon-delete-button"
                            style="font-size: 15px"
                        ></i>
                        删除</el-button
                    >
                </template>
            </el-table-column>
        </el-table>
        <div class="pagination">
            <el-pagination
                background
                layout="total, sizes, prev, pager, next, jumper"
                :current-page="currentPage"
                :page-size="pageSize"
                :total="total"
                :page-sizes="[5, 10, 20, 50]"
                @current-change="handleCurrentChange"
                @size-change="handleSizeChange"
            >
            </el-pagination>
        </div>

        <el-dialog
            title="添加歌手"
            v-model="centerDialogVisible"
            width="400px"
            center
        >
            <el-form :model="registerForm" ref="registerFormRef" label-width="80px">
                <el-form-item prop="name" label="歌手名" size="mini">
                    <el-input
                        v-model="registerForm.name"
                        placeholder="歌手名"
                    ></el-input>
                </el-form-item>
                <el-form-item label="性别" size="mini">
                    <el-radio-group v-model="registerForm.sex">
                        <el-radio :value="0">女</el-radio>
                        <el-radio :value="1">男</el-radio>
                        <el-radio :value="2">组合</el-radio>
                        <el-radio :value="3">不明</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item prop="birth" label="生日" size="mini">
                    <el-date-picker
                        type="date"
                        placeholder="选择日期"
                        v-model="registerForm.birth"
                        style="width: 100%"
                    ></el-date-picker>
                </el-form-item>
                <el-form-item prop="location" label="地区" size="mini">
                    <el-input
                        v-model="registerForm.location"
                        placeholder="地区"
                    ></el-input>
                </el-form-item>
                <el-form-item prop="introduction" label="简介" size="mini">
                    <el-input
                        v-model="registerForm.introduction"
                        placeholder="简介"
                        type="textarea"
                    ></el-input>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button size="mini" @click="centerDialogVisible = false"
                    >取消</el-button
                >
                <el-button size="mini" @click="addSinger">确定</el-button>
            </template>
        </el-dialog>

        <el-dialog
            title="修改歌手"
            v-model="editVisible"
            width="400px"
            center
        >
            <el-form :model="form" ref="formRef" label-width="80px">
                <el-form-item prop="name" label="歌手名" size="mini">
                    <el-input
                        v-model="form.name"
                        placeholder="歌手名"
                    ></el-input>
                </el-form-item>
                <el-form-item label="性别" size="mini">
                    <el-radio-group v-model="form.sex">
                        <el-radio :value="0">女</el-radio>
                        <el-radio :value="1">男</el-radio>
                        <el-radio :value="2">组合</el-radio>
                        <el-radio :value="3">不明</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item label="生日" size="mini">
                    <el-date-picker
                        type="date"
                        placeholder="选择日期"
                        v-model="form.birth"
                        style="width: 100%"
                    ></el-date-picker>
                </el-form-item>
                <el-form-item prop="location" label="地区" size="mini">
                    <el-input
                        v-model="form.location"
                        placeholder="地区"
                    ></el-input>
                </el-form-item>
                <el-form-item prop="introduction" label="简介" size="mini">
                    <el-input
                        v-model="form.introduction"
                        placeholder="简介"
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
            title="删除歌手"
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
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { FormInstance } from 'element-plus'
import { delSinger, getSingerByPage, setSinger, updateSinger } from '@/api'
import { API_HOST } from '@/api/http'
import { attachBirth, beforeAvatorUpload, changeSex, errorMessage, formatDate, getUrl, notify } from '@/utils/common'
import type { Singer, SingerPayload } from '@/types'

const router = useRouter()

const centerDialogVisible = ref(false)
const editVisible = ref(false)
const delVisible = ref(false)

const registerFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

const registerForm = reactive({
    name: '',
    // 后端 SingerRequest.sex 是 Byte(@NotNull)，给个默认值避免空值 400
    sex: 1 as number | string,
    birth: '' as string | Date | null,
    location: '',
    introduction: ''
})

const form = reactive({
    id: '' as number | string,
    name: '',
    sex: 0 as number | string,
    birth: '' as string | Date | null,
    location: '',
    introduction: ''
})

const tableData = ref<Singer[]>([])
const select_word = ref('')
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)
const idx = ref(-1)
const multipleSelection = ref<Singer[]>([])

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

// 查询所有歌手（服务端分页）
function getData(): void {
    getSingerByPage(currentPage.value, pageSize.value, select_word.value).then((res) => {
        if (res.code === 20000 || res.success === true) {
            tableData.value = res.data.list
            total.value = res.data.total
        } else {
            notify(res.message || '获取歌手列表失败', 'error')
        }
    })
}

// 按关键词重新查询：必须回到第一页
function handleSearch(): void {
    currentPage.value = 1
    getData()
}

// 添加歌手
async function addSinger(): Promise<void> {
    if (registerFormRef.value) {
        try {
            await registerFormRef.value.validate()
        } catch {
            return
        }
    }
    const payload: SingerPayload = {
        name: registerForm.name,
        sex: registerForm.sex,
        birth: formatDate(registerForm.birth),
        location: registerForm.location,
        introduction: registerForm.introduction
    }
    setSinger(payload)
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
function handleEdit(row: Singer): void {
    editVisible.value = true
    form.id = row.id
    form.name = row.name
    form.sex = row.sex
    form.birth = row.birth
    form.location = row.location
    form.introduction = row.introduction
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
    const payload: SingerPayload = {
        name: form.name,
        sex: form.sex,
        birth: formatDate(form.birth),
        location: form.location,
        introduction: form.introduction
    }
    updateSinger(form.id, payload)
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
    return `${API_HOST}/singers/${id}/picture`
}

function handleAvatorSuccess(res: { code: number; success?: boolean; message?: string }): void {
    if (res.code == 20000 || res.success === true) {
        getData()
        notify('上传成功', 'success')
    } else {
        notify(res.message || '上传失败', 'error')
    }
}

// 删除一名歌手
function deleteRow(): void {
    delSinger(idx.value)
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

function handleSelectionChange(val: Singer[]): void {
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
function songEdit(id: number, name: string): void {
    router.push({ path: '/Song', query: { id, name } })
}

onMounted(() => {
    getData()
})
</script>

<style scoped>
.handle-box {
    margin-bottom: 20px;
}
.singer-img {
    width: 100%;
    height: 120px;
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
</style>
