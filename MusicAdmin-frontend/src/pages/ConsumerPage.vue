<!--
 * 前端用户管理页面
-->
<template>
    <div class="table">
        <div class="container">
            <div class="handle-box">
                <el-input
                    v-model="select_word"
                    placeholder="筛选相关用户"
                    class="handle-input"
                    clearable
                    @keyup.enter="handleSearch"
                    @clear="handleSearch"
                ></el-input>
                <el-button type="primary" size="small" @click="handleSearch">筛选</el-button>
                <br /><br />
                <el-button type="danger" style="font-size: 14px" size="small" @click="delAll">
                    <i class="iconfont icon-delete-button" style="font-size: 15px"></i>
                    批量删除</el-button>
                <el-button type="success" size="small" style="font-size: 14px" @click="centerDialogVisible = true">
                    <i class="iconfont icon-add-button" style="font-size: 15px"></i>
                    添加用户</el-button>
            </div>
        </div>
        <el-table
            ref="multipleTable"
            border
            style="width: 100%"
            height="680px"
            :data="tableData"
            @selection-change="handleSelectionChange"
        >
            <el-table-column type="selection" width="40"></el-table-column>
            <el-table-column label="用户图片" width="130" align="center">
                <template #default="scope">
                    <div class="consumer-img">
                        <img :src="getUrl(scope.row.avator)" style="width: 100%" />
                    </div>
                    <el-upload
                        :action="uploadUrl(scope.row.id)" :headers="uploadHeaders()"
                        :before-upload="beforeAvatorUpload"
                        :on-success="handleAvatorSuccess"
                    >
                        <el-button style="font-size: 14px" type="success" size="small">
                            <i class="iconfont icon-refresh-button" style="font-size: 15px"></i>
                            更换</el-button>
                    </el-upload>
                </template>
            </el-table-column>
            <el-table-column prop="username" label="用户名" width="120" align="center"></el-table-column>
            <el-table-column label="性别" width="50" align="center">
                <template #default="scope">
                    {{ changeSex(scope.row.sex) }}
                </template>
            </el-table-column>
            <el-table-column prop="phoneNum" label="手机号" width="120" align="center"></el-table-column>
            <el-table-column prop="email" label="电子邮箱" width="240" align="center"></el-table-column>
            <el-table-column label="生日" width="120" align="center">
                <template #default="scope">
                    {{ attachBirth(scope.row.birth) }}
                </template>
            </el-table-column>
            <el-table-column prop="introduction" label="签名" align="center"></el-table-column>
            <el-table-column prop="location" label="地区" width="100" align="center"></el-table-column>
            <el-table-column label="操作" width="420" fixed="right" align="center">
                <template #default="scope">
                    <el-button style="font-size: 14px" size="small" type="warning" @click="getCollect(scope.row.id)">
                        <i class="iconfont icon-collect-button" style="font-size: 15px"></i>
                        收藏</el-button>
                    <el-button type="success" size="small" style="font-size: 14px" @click="handleEdit(scope.row)">
                        <i class="iconfont icon-edit-button" style="font-size: 15px"></i>
                        编辑</el-button>
                    <el-button style="font-size: 14px" size="small" type="danger" @click="handleDelete(scope.row.id)">
                        <i class="iconfont icon-delete-button" style="font-size: 15px"></i>
                        删除</el-button>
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

        <el-dialog title="添加新用户" v-model="centerDialogVisible" width="400px" center>
            <el-form :model="registerForm" ref="registerFormRef" label-width="80px" :rules="rules">
                <el-form-item prop="username" label="用户名" size="mini">
                    <el-input v-model="registerForm.username" placeholder="用户名"></el-input>
                </el-form-item>
                <el-form-item prop="password" label="密码" size="mini">
                    <el-input type="password" v-model="registerForm.password" placeholder="密码"></el-input>
                </el-form-item>
                <el-form-item label="性别" size="mini">
                    <input type="radio" name="sex" value="0" v-model="registerForm.sex" />&nbsp;女&nbsp;&nbsp;
                    <input type="radio" name="sex" value="1" v-model="registerForm.sex" />&nbsp;男
                </el-form-item>
                <el-form-item prop="phoneNum" label="手机号" size="mini">
                    <el-input v-model="registerForm.phoneNum" placeholder="手机号"></el-input>
                </el-form-item>
                <el-form-item prop="email" label="电子邮箱" size="mini">
                    <el-input v-model="registerForm.email" placeholder="电子邮箱"></el-input>
                </el-form-item>
                <el-form-item prop="birth" label="生日" size="mini">
                    <el-date-picker type="date" placeholder="选择日期" v-model="registerForm.birth" style="width: 100%"></el-date-picker>
                </el-form-item>
                <el-form-item prop="introduction" label="签名" size="mini">
                    <el-input v-model="registerForm.introduction" placeholder="签名"></el-input>
                </el-form-item>
                <el-form-item prop="location" label="地区" size="mini">
                    <el-input v-model="registerForm.location" placeholder="地区"></el-input>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button size="mini" @click="centerDialogVisible = false">取消</el-button>
                <el-button size="mini" @click="addConsumer">确定</el-button>
            </template>
        </el-dialog>

        <el-dialog title="修改用户" v-model="editVisible" width="400px" center>
            <el-form :model="form" ref="formRef" label-width="80px" :rules="rules">
                <el-form-item prop="username" label="用户名" size="mini">
                    <el-input v-model="form.username" placeholder="用户名"></el-input>
                </el-form-item>
                <el-form-item prop="password" label="密码" size="mini">
                    <el-input type="password" v-model="form.password" placeholder="密码"></el-input>
                </el-form-item>
                <el-form-item label="性别" size="mini">
                    <input type="radio" name="sex" value="0" v-model="form.sex" />&nbsp;女&nbsp;&nbsp;
                    <input type="radio" name="sex" value="1" v-model="form.sex" />&nbsp;男
                </el-form-item>
                <el-form-item prop="phoneNum" label="手机号" size="mini">
                    <el-input v-model="form.phoneNum" placeholder="手机号"></el-input>
                </el-form-item>
                <el-form-item prop="email" label="电子邮箱" size="mini">
                    <el-input v-model="form.email" placeholder="电子邮箱"></el-input>
                </el-form-item>
                <el-form-item prop="birth" label="生日" size="mini">
                    <el-date-picker type="date" placeholder="选择日期" v-model="form.birth" style="width: 100%"></el-date-picker>
                </el-form-item>
                <el-form-item prop="introduction" label="签名" size="mini">
                    <el-input v-model="form.introduction" placeholder="签名"></el-input>
                </el-form-item>
                <el-form-item prop="location" label="地区" size="mini">
                    <el-input v-model="form.location" placeholder="地区"></el-input>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button size="mini" @click="editVisible = false">取消</el-button>
                <el-button size="mini" @click="editSave">确定</el-button>
            </template>
        </el-dialog>

        <el-dialog title="删除用户" v-model="delVisible" width="300px" center>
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
import type { FormInstance, FormRules } from 'element-plus'
import { delConsumer, getConsumerByPage, setConsumer, updateConsumer } from '@/api'
import { API_HOST } from '@/api/http'
import { attachBirth, beforeAvatorUpload, changeSex, errorMessage, formatDate, getUrl, notify } from '@/utils/common'
import type { Consumer, ConsumerPayload } from '@/types'

const router = useRouter()

const centerDialogVisible = ref(false)
const editVisible = ref(false)
const delVisible = ref(false)

const registerFormRef = ref<FormInstance>()
const formRef = ref<FormInstance>()

const registerForm = reactive({
    username: '',
    password: '',
    sex: '1',
    phoneNum: '',
    email: '',
    birth: '' as string | Date | null,
    introduction: '',
    location: ''
})

const form = reactive({
    id: '' as number | string,
    username: '',
    password: '',
    sex: '',
    phoneNum: '',
    email: '',
    birth: '' as string | Date | null,
    introduction: '',
    location: ''
})

const tableData = ref<Consumer[]>([])
const select_word = ref('')
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)
const idx = ref<number>(-1)
const multipleSelection = ref<Consumer[]>([])

const rules: FormRules = {
    username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
    phoneNum: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
    email: [
        { required: true, message: '请输入电子邮箱', trigger: 'blur' },
        { type: 'email', message: '请输入正确的电子邮箱地址', trigger: ['blur', 'change'] }
    ],
    introduction: [{ required: true, message: '请输入签名', trigger: 'blur' }],
    location: [{ required: true, message: '请输入地区', trigger: 'blur' }]
}

function handleCurrentChange(val: number): void {
    currentPage.value = val
    getData()
}

function handleSizeChange(val: number): void {
    pageSize.value = val
    currentPage.value = 1
    getData()
}

// 查询所有用户（服务端分页）
function getData(): void {
    getConsumerByPage(currentPage.value, pageSize.value, select_word.value).then((res) => {
        if (res.code === 20000 || res.success === true) {
            tableData.value = res.data.list
            total.value = res.data.total
        } else {
            notify(res.message || '获取用户列表失败', 'error')
        }
    })
}

// 按关键词重新查询：必须回到第一页
function handleSearch(): void {
    currentPage.value = 1
    getData()
}

// 添加用户
async function addConsumer(): Promise<void> {
    if (!registerFormRef.value) return
    try {
        await registerFormRef.value.validate()
    } catch {
        return
    }
    const payload: ConsumerPayload = {
        username: registerForm.username,
        password: registerForm.password,
        // 后端 sex 是 Byte，传数字而不是表单字符串
        sex: Number(registerForm.sex),
        phoneNum: registerForm.phoneNum,
        email: registerForm.email,
        birth: formatDate(registerForm.birth),
        introduction: registerForm.introduction,
        location: registerForm.location
    }
    setConsumer(payload)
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
function handleEdit(row: Consumer): void {
    editVisible.value = true
    form.id = row.id
    form.username = row.username
    // 不把 BCrypt 哈希预填进密码框：留空表示「不修改密码」
    form.password = ''
    form.sex = String(row.sex)
    form.phoneNum = row.phoneNum
    form.email = row.email
    form.birth = row.birth
    form.introduction = row.introduction
    form.location = row.location
}

// 保存编辑页面修改的数据
async function editSave(): Promise<void> {
    if (!formRef.value) return
    try {
        await formRef.value.validate()
    } catch {
        return
    }
    // 走管理员侧 PATCH /consumers/{id}；username 是登录凭据不发送，password 留空即不发送
    const payload: ConsumerPayload = {
        sex: Number(form.sex),
        phoneNum: form.phoneNum,
        email: form.email,
        birth: formatDate(form.birth),
        introduction: form.introduction,
        location: form.location
    }
    if (form.password) {
        payload.password = form.password
    }
    updateConsumer(form.id, payload)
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

// el-upload 走原生 XHR，不经过 axios 拦截器，需自行携带 Token
function uploadHeaders(): Record<string, string> {
    return { Authorization: localStorage.getItem('adminToken') || '' }
}

function uploadUrl(id: number): string {
    return `${API_HOST}/consumers/${id}/avatar`
}

function handleAvatorSuccess(res: { code: number; success?: boolean; message?: string }): void {
    if (res.code == 20000 || res.success === true) {
        getData()
        notify('上传成功', 'success')
    } else {
        notify(res.message || '上传失败', 'error')
    }
}

// 删除一名用户
function deleteRow(): void {
    delConsumer(idx.value)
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

function handleSelectionChange(val: Consumer[]): void {
    multipleSelection.value = val
}

function delAll(): void {
    for (const item of multipleSelection.value) {
        handleDelete(item.id)
        deleteRow()
    }
    multipleSelection.value = []
}

// 转向该用户的收藏列表
function getCollect(id: number): void {
    router.push({ path: '/collect', query: { id } })
}

onMounted(() => {
    getData()
})
</script>

<style scoped>
.handle-box {
    margin-bottom: 20px;
}
.consumer-img {
    width: 100%;
    height: 110px;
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
