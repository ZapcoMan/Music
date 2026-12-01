<!--
 * 歌单歌曲页面
-->
<template>
    <div class="table">
        <div class="crumbs" style="padding: 20px 0 5px 20px">
            <i class="iconfont icon-r-list" style="font-size: 24px">
                歌单歌曲管理</i>
        </div>
        <div class="container">
            <div class="handle-box">
                <el-input v-model="select_word" placeholder="请输入歌曲名" class="handle-input"></el-input>
                <br /><br />
                <el-button type="danger" size="small" style="font-size: 14px" @click="delAll">
                    <i class="iconfont icon-delete-button" style="font-size: 15px"></i>
                    批量删除</el-button>
                <el-button type="success" size="small" style="font-size: 14px" @click="centerDialogVisible = true">
                    <i class="iconfont icon-add-button" style="font-size: 15px"></i>
                    添加歌曲</el-button>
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
            <el-table-column label="操作" width="150" align="center" fixed="right">
                <template #default="scope">
                    <el-button style="font-size: 18px" type="danger" @click="handleDelete(scope.row.id)">
                        <i class="iconfont icon-r-delete" style="font-size: 22px"></i>
                        删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-dialog title="添加歌曲" v-model="centerDialogVisible" width="400px" center>
            <el-form :model="registerForm" label-width="80px">
                <el-form-item prop="singerName" label="歌手名字" size="mini">
                    <el-input v-model="registerForm.singerName" placeholder="歌手名字"></el-input>
                </el-form-item>
                <el-form-item prop="songName" label="歌曲名字" size="mini">
                    <el-input v-model="registerForm.songName" placeholder="歌曲名字"></el-input>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button size="mini" @click="centerDialogVisible = false">取消</el-button>
                <el-button size="mini" @click="getSongId">确定</el-button>
            </template>
        </el-dialog>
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
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { delListSong, listSongAdd, listSongDetail, songOfSongId, songOfSongName } from '@/api'
import { errorMessage, notify } from '@/utils/common'
import type { Song } from '@/types'

const route = useRoute()

const centerDialogVisible = ref(false)
const delVisible = ref(false)
const registerForm = reactive({
    singerName: '',
    songName: ''
})
const tableData = ref<Song[]>([])
const tempData = ref<Song[]>([])
const select_word = ref('')
const idx = ref<number>(-1)
const multipleSelection = ref<Song[]>([])
const songListId = String(route.query.id ?? '')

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

function getData(): void {
    tempData.value = []
    tableData.value = []
    listSongDetail(songListId).then((res) => {
        for (const item of res.data || []) {
            getSong(item.songId)
        }
    })
}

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

// 添加歌曲前获取歌曲 id
function getSongId(): void {
    const songOfName = registerForm.singerName + '-' + registerForm.songName
    songOfSongName(songOfName).then((res) => {
        const matched = (res.data || [])[0]
        if (matched == undefined) {
            notify('歌曲或者歌名不正确', 'warning')
            return
        }
        addSong(matched.id)
    })
}

// 添加歌曲
function addSong(songId: number): void {
    const params = new URLSearchParams()
    params.append('songId', String(songId))
    listSongAdd(songListId, params)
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

// 删除一条歌曲
function deleteRow(): void {
    delListSong(idx.value, songListId)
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

onMounted(() => {
    getData()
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
