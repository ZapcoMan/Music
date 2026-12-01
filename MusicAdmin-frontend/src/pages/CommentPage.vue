<!--
 * 评论页面
-->
<template>
    <div class="table">
        <div class="crumbs" style="padding: 20px 0 5px 20px;">
            <i class="iconfont icon-r-list" style="font-size: 24px;"> 评论信息</i>
        </div>
        <div class="container">
            <div class="handle-box">
                <el-input v-model="select_word" placeholder="筛选关键词" class="handle-input"></el-input>
                <br><br>
                <el-button type="danger" style="font-size: 18px;" @click="delAll"><i class="iconfont icon-r-delete" style="font-size: 22px"></i> 批量删除</el-button>
            </div>
        </div>
        <el-table ref="multipleTable" border style="width:100%" height="680px" :data="tableData" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="40"></el-table-column>
            <el-table-column prop="name" label="用户名" align="center"></el-table-column>
            <el-table-column prop="content" label="评论内容" align="center"></el-table-column>
            <el-table-column label="操作" width="150" align="center">
                <template #default="scope">
                    <el-button style="font-size: 18px;" type="danger" @click="handleDelete(scope.row)"><i class="iconfont icon-r-delete" style="font-size: 22px"></i> 删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <el-dialog title="删除评论" v-model="delVisible" width="300px" center>
            <div align="center">删除不可恢复，是否确定删除？</div>
            <template #footer>
                <el-button size="mini" @click="delVisible = false">取消</el-button>
                <el-button size="mini" @click="deleteRow">确定</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { deleteComment, getCommentOfSongListId, getUserOfId } from '@/api'
import { errorMessage, notify } from '@/utils/common'
import type { Comment } from '@/types'

const route = useRoute()

const delVisible = ref(false)
const tableData = ref<Comment[]>([])
const tempData = ref<Comment[]>([])
const select_word = ref('')
const idx = ref<Comment | null>(null)
const multipleSelection = ref<Comment[]>([])

watch(select_word, () => {
    if (select_word.value === '') {
        tableData.value = tempData.value
    } else {
        tableData.value = []
        for (const item of tempData.value) {
            if ((item.name ?? '').includes(select_word.value)) {
                tableData.value.push(item)
            }
        }
    }
})

// 查询指定歌单的评论列表
function getData(): void {
    tempData.value = []
    tableData.value = []
    getCommentOfSongListId(route.query.id as string).then((res) => {
        for (const item of res.data || []) {
            getUsers(item.userId, item)
        }
    })
}

// 获取用户名，连同评论对象放入表格
function getUsers(id: number, item: Comment): void {
    getUserOfId(id)
        .then((res) => {
            const o = item
            // 载荷在 R.data；账号可能已注销，给出可读占位
            const publicInfo = res.data
            o.name = publicInfo ? publicInfo.username : '已注销用户'
            tempData.value.push(o)
            tableData.value.push(o)
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 删除一条评论
function deleteRow(): void {
    if (!idx.value) return
    deleteComment(idx.value.id)
        .then((res) => {
            if (res.data === true) {
                getData()
                notify('删除成功', 'success')
            } else {
                notify('删除失败', 'error')
            }
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
    delVisible.value = false
}

function handleDelete(row: Comment): void {
    idx.value = row
    delVisible.value = true
}

function handleSelectionChange(val: Comment[]): void {
    multipleSelection.value = val
}

// 批量删除已选择的项
function delAll(): void {
    for (const item of multipleSelection.value) {
        handleDelete(item)
        deleteRow()
    }
    multipleSelection.value = []
}

onMounted(() => {
    getData()
})
</script>

<style scoped>
    .handle-box{
        margin-bottom: 20px;
    }
    .handle-input{
        width: 300px;
        display: inline-block;
    }
</style>
