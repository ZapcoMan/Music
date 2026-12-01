<!--
 * 收藏页面
-->
<template>
    <div class="table">
        <div class="crumbs" style="padding: 20px 0 5px 20px">
            <i class="iconfont icon-r-list" style="font-size: 24px">
                收藏信息</i>
        </div>
        <div class="container">
            <div class="handle-box">
                <el-input v-model="select_word" placeholder="筛选关键词" class="handle-input"></el-input>
                <br /><br />
                <el-button type="danger" size="small" style="font-size: 18px" @click="delAll">
                    <i class="iconfont icon-r-delete" style="font-size: 24px"></i>
                    批量删除</el-button>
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
            <el-table-column prop="name" label="歌手-歌名" align="center"></el-table-column>
            <el-table-column label="操作" width="150" align="center">
                <template #default="scope">
                    <el-button style="font-size: 18px" type="danger" @click="handleDelete(scope.row)">
                        <i class="iconfont icon-r-delete" style="font-size: 22px"></i>
                        删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <el-dialog title="删除歌曲" v-model="delVisible" width="300px" center>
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
import { deleteCollection, getCollectOfUserId, songOfSongId } from '@/api'
import { errorMessage, notify } from '@/utils/common'
import type { Song } from '@/types'

const delVisible = ref(false)
const tableData = ref<Song[]>([])
const tempData = ref<Song[]>([])
const select_word = ref('')
const idx = ref<Song | null>(null)
const multipleSelection = ref<Song[]>([])

// 搜索框内容变化时，表格内容跟着过滤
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

// 查询该用户所有收藏的歌曲
function getData(): void {
    tempData.value = []
    tableData.value = []
    getCollectOfUserId().then((res) => {
        for (const item of res.data || []) {
            getSong(item.songId)
        }
    })
}

// 根据歌曲 id 查询歌曲对象
function getSong(id: number): void {
    songOfSongId(id)
        .then((res) => {
            tempData.value.push(res.data)
            tableData.value.push(res.data)
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 删除一条收藏
function deleteRow(): void {
    if (!idx.value) return
    deleteCollection(idx.value.id)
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

function handleDelete(row: Song): void {
    idx.value = row
    delVisible.value = true
}

function handleSelectionChange(val: Song[]): void {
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
.handle-box {
    margin-bottom: 20px;
}
.handle-input {
    width: 300px;
    display: inline-block;
}
</style>
