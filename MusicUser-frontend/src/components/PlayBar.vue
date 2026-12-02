<!--
 * 播放进度条
-->
<template>
    <div class="play-bar" :class="{ show: !toggle }">
        <div
            @click="toggle = !toggle"
            class="item-up"
            :class="{ turn: toggle }"
        >
            <svg class="icon">
                <use xlink:href="#icon-jiantou-shang-cuxiantiao"></use>
            </svg>
        </div>
        <div class="kongjian">
            <!-- 上一首 -->
            <div class="item" @click="prev">
                <svg class="icon">
                    <use xlink:href="#icon-ziyuanldpi"></use>
                </svg>
            </div>
            <!-- 播放 -->
            <div class="item" @click="togglePlay">
                <svg class="icon">
                    <use :xlink:href="playButtonUrl"></use>
                </svg>
            </div>
            <!-- 下一首 -->
            <div class="item" @click="next">
                <svg class="icon">
                    <use xlink:href="#icon-ziyuanldpi1"></use>
                </svg>
            </div>
            <!-- 歌曲图片 -->
            <div class="item-img" @click="toLyric">
                <img :src="picUrl" />
            </div>
            <!-- 播放进度 -->
            <div class="playing-speed">
                <!-- 播放开始时间 -->
                <div class="current-time">{{ nowTime }}</div>
                <div class="progress-box">
                    <div class="item-song-title">
                        <div>{{ title }}</div>
                        <div>{{ artist }}</div>
                    </div>
                    <div ref="progress" class="progress" @mousemove="mousemove">
                        <!-- 进度条 -->
                        <div class="bg" @click="updatemove">
                            <div
                                ref="curProgress"
                                class="cur-progress"
                                :style="{ width: curLength + '%' }"
                            ></div>
                        </div>
                        <!-- 拖动的点点 -->
                        <div
                            class="idot"
                            :style="{ left: curLength + '%' }"
                            @mousedown="mousedown"
                            @mouseup="mouseup"
                        ></div>
                    </div>
                </div>
                <!-- 播放结束时间 -->
                <div class="left-time">{{ songTime }}</div>
                <!-- 音量 -->
                <div class="item item-volume">
                    <svg v-if="volume == 0" class="icon">
                        <use xlink:href="#icon-yinliangjingyinheix"></use>
                    </svg>
                    <svg v-else class="icon">
                        <use xlink:href="#icon-yinliang1"></use>
                    </svg>
                    <el-slider
                        class="volume"
                        v-model="volume"
                        :vertical="true"
                    ></el-slider>
                </div>
                <!-- 收藏 -->
                <div class="item" @click="collection">
                    <svg :class="{ active: isActive }" class="icon">
                        <use xlink:href="#icon-xihuan-shi"></use>
                    </svg>
                </div>
                <!-- 分享 -->
                <div class="item" @click="share" style="padding-bottom: -5px">
                    <svg
                        width="16"
                        height="19"
                        xmlns="http://www.w3.org/2000/svg"
                        xmlns:svg="http://www.w3.org/2000/svg"
                        xmlns:se="http://svg-edit.googlecode.com"
                        class="bi bi-share-fill"
                        se:nonce="62333"
                    >
                        <g class="layer">
                            <title>Layer 1</title>
                            <path
                                d="m11,2.5a2.5,2.5 0 1 1 0.6,1.63l-6.72,3.12a2.5,2.5 0 0 1 0,1.5l6.72,3.12a2.5,2.5 0 1 1 -0.48,0.88l-6.72,-3.12a2.5,2.5 0 1 1 0,-3.26l6.72,-3.12a2.5,2.5 0 0 1 -0.12,-0.75z"
                                id="svg_62333_1"
                            />
                        </g>
                    </svg>
                </div>
                <!-- 下载 -->
                <div class="item" @click="downloadSong">
                    <svg class="icon">
                        <use xlink:href="#icon-xiazai"></use>
                    </svg>
                </div>
                <!-- 当前播放的歌曲列表 -->
                <div class="item" @click="changeAside">
                    <svg class="icon">
                        <use xlink:href="#icon-liebiao"></use>
                    </svg>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { parseLyric } from '../utils/lyric'
import { replaceLName, replaceFName, notify, errorMessage } from '../utils/common'
import { HOST } from '../api/http'
import { download, setCollect, getCollectOfUserId, delCollectOfUserId } from '../api/index'
import { useSongStore } from '../store/song'
import { useConfigureStore } from '../store/configure'
import { useUserStore } from '../store/user'

const router = useRouter()
const songStore = useSongStore()
const configureStore = useConfigureStore()
const userStore = useUserStore()

// 本地状态
const nowTime = ref('00:00') // 当前播放进度的时间
const songTime = ref('00:00') // 当前歌曲总时间
const curLength = ref(0) // 进度条的位置
const progressLength = ref(0) // 进度条的总长度
const mouseStartX = ref(0) // 拖拽开始位置
const tag = ref(false) // 拖拽开始结束的标志，当开始拖拽，它的值才会变成true
const volume = ref(50) // 音量，默认一半
const toggle = ref(true) // 显示隐藏播放器页面

const progress = ref<HTMLElement>()
const curProgress = ref<HTMLElement>()

// 来自 store 的播放状态
const id = computed(() => songStore.id)
const url = computed(() => songStore.url)
const isPlay = computed(() => songStore.isPlay)
const playButtonUrl = computed(() => songStore.playButtonUrl)
const picUrl = computed(() => songStore.picUrl)
const title = computed(() => songStore.title)
const artist = computed(() => songStore.artist)
const duration = computed(() => songStore.duration)
const curTime = computed(() => songStore.curTime)
const listIndex = computed(() => songStore.listIndex)
const listOfSongs = computed(() => songStore.listOfSongs)
const autoNext = computed(() => songStore.autoNext)
const loginIn = computed(() => configureStore.loginIn)
const userId = computed(() => userStore.userId)
const isActive = computed(() => configureStore.isActive)

// 切换播放状态的图标
watch(isPlay, () => {
    if (isPlay.value) {
        songStore.setPlayButtonUrl('#icon-zanting')
    } else {
        songStore.setPlayButtonUrl('#icon-bofang')
    }
})
watch(curTime, () => {
    nowTime.value = formatSeconds(curTime.value)
    songTime.value = formatSeconds(duration.value)
    curLength.value = (curTime.value / duration.value) * 100
})
// 音量变化
watch(volume, () => {
    songStore.setVolume(volume.value / 100)
})
// 自动播放下一首
watch(autoNext, () => {
    next()
})

function measureProgressWidth() {
    const el = progress.value
    if (el) {
        progressLength.value = el.getBoundingClientRect().width
    }
}

function handleResize() {
    measureProgressWidth()
}
function handleDocMouseUp() {
    tag.value = false
}
function handleVolumeBoxClick(e: Event) {
    document.querySelector('.volume')?.classList.add('show-volume')
    e.stopPropagation()
}
function handleVolumeClick(e: Event) {
    e.stopPropagation()
}
function handleDocClick() {
    const el = document.querySelector('.volume')
    if (el) {
        el.classList.remove('show-volume')
    }
}

onMounted(() => {
    measureProgressWidth()
    // 进度条宽度原来只在 mounted 量一次，窗口缩放后点击与拖拽的百分比换算仍用旧宽度
    window.addEventListener('resize', handleResize)
    // 拖拽过程中若鼠标在 idot 元素之外松开，元素上的 mouseup 不会触发，tag 会一直停在 true
    document.addEventListener('mouseup', handleDocMouseUp)
    const volumeBox = document.querySelector('.item-volume')
    const volumeEl = document.querySelector('.volume')
    if (volumeBox) {
        volumeBox.addEventListener('click', handleVolumeBoxClick, false)
    }
    if (volumeEl) {
        volumeEl.addEventListener('click', handleVolumeClick, false)
    }
    document.addEventListener('click', handleDocClick, false)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
    document.removeEventListener('mouseup', handleDocMouseUp)
    document.removeEventListener('click', handleDocClick)
    document.querySelector('.item-volume')?.removeEventListener('click', handleVolumeBoxClick)
    document.querySelector('.volume')?.removeEventListener('click', handleVolumeClick)
})

// 分享
function share() {
    if (id.value && id.value != '') {
        copyToClip(
            '分享一首《' +
                title.value +
                '》点击【' +
                window.location.origin +
                '/#/lyric?songId=' +
                id.value +
                '】与我一起聆听！'
        )
    } else {
        notify('当前未选择音乐。', 'error')
    }
}

function copyToClip(content: string) {
    // 现代浏览器优先 navigator.clipboard（异步，能拿到真实的成败）。
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
            .writeText(content)
            .then(() => {
                notify('您已成功获取音乐链接，快去粘贴分享吧。', 'success')
            })
            .catch(() => {
                notify('复制失败，请手动选中链接复制。', 'error')
            })
        return
    }
    // 降级路径只在旧浏览器/非安全上下文用到
    const aux = document.createElement('input')
    aux.setAttribute('value', content)
    document.body.appendChild(aux)
    aux.select()
    let copied = false
    try {
        copied = document.execCommand('copy')
    } finally {
        document.body.removeChild(aux)
    }
    if (copied) {
        notify('您已成功获取音乐链接，快去粘贴分享吧。', 'success')
    } else {
        notify('复制失败，请手动选中链接复制。', 'error')
    }
}

// 控制音乐播放、暂停
function togglePlay() {
    if (!id.value || id.value == '') {
        notify('当前未选择音乐。', 'error')
        return
    }
    if (isPlay.value) {
        songStore.setIsPlay(false)
    } else {
        songStore.setIsPlay(true)
    }
}

// 解析时间
function formatSeconds(value: number): string {
    const theTime = Math.trunc(value)
    let result = '' // 返回值
    const hour = Math.trunc(theTime / 3600) // 小时
    const minute = Math.trunc((theTime / 60) % 60) // 分钟
    const second = Math.trunc(theTime % 60) // 秒
    if (hour > 0) {
        if (hour < 10) {
            result = '0' + hour + ':'
        } else {
            result = hour + ':'
        }
    }
    if (minute > 0) {
        if (minute < 10) {
            result += '0' + minute + ':'
        } else {
            result += minute + ':'
        }
    } else {
        result += '00:'
    }
    if (second > 0) {
        if (second < 10) {
            result += '0' + second
        } else {
            result += second
        }
    } else {
        result += '00'
    }
    return result
}

// 拖拽开始
function mousedown(e: MouseEvent) {
    if (!id.value || id.value == '') {
        return
    }
    mouseStartX.value = e.clientX
    tag.value = true
}

// 拖拽结束
function mouseup() {
    tag.value = false
}

// 拖拽中
function mousemove(e: MouseEvent) {
    if (!duration.value) {
        return
    }
    if (tag.value) {
        const movementX = e.clientX - mouseStartX.value // 点点移动的距离
        const curLengthPx = curProgress.value?.getBoundingClientRect().width ?? 0
        let newPercent = ((movementX + curLengthPx) / progressLength.value) * 100
        if (newPercent > 100) {
            newPercent = 100
        }
        curLength.value = newPercent
        mouseStartX.value = e.clientX
        changeTime(newPercent)
    }
}

// 更改歌曲进度
function changeTime(percent: number) {
    const newCurTime = percent * 0.01 * duration.value
    songStore.setChangeTime(newCurTime)
}

// 点击播放条切换播放进度
function updatemove(e: MouseEvent) {
    if (!id.value || id.value == '') {
        return
    }
    if (!tag.value) {
        // 统一取视口坐标，与 progressLength 的计算口径相同
        const rect = progress.value?.getBoundingClientRect()
        if (!rect) return
        let newPercent = ((e.clientX - rect.left) / progressLength.value) * 100
        if (newPercent > 100) {
            newPercent = 100
        } else if (newPercent < 0) {
            newPercent = 0
        }
        curLength.value = newPercent
        changeTime(newPercent)
    }
}

// 显示播放中的歌曲列表
function changeAside() {
    configureStore.setShowAside(true)
}

// 上一首
function prev() {
    if (!id.value || id.value == '') {
        notify('当前未选择音乐。', 'error')
        return
    }
    if (listIndex.value != -1 && listOfSongs.value.length > 1) {
        if (listIndex.value > 0) {
            songStore.setListIndex(listIndex.value - 1)
        } else {
            songStore.setListIndex(listOfSongs.value.length - 1)
        }
        toplay(listOfSongs.value[listIndex.value].url)
    }
}

// 下一首
function next() {
    if (!id.value || id.value == '') {
        notify('当前未选择音乐。', 'error')
        return
    }
    if (listIndex.value != -1 && listOfSongs.value.length > 1) {
        if (listIndex.value < listOfSongs.value.length - 1) {
            songStore.setListIndex(listIndex.value + 1)
        } else {
            songStore.setListIndex(0)
        }
        toplay(listOfSongs.value[listIndex.value].url)
    }
}

// 播放音乐
function toplay(urlParam: string) {
    if (urlParam && urlParam != url.value) {
        const song = listOfSongs.value[listIndex.value]
        songStore.setId(song.id)
        songStore.setUrl(HOST + urlParam)
        songStore.setPicUrl(HOST + song.pic)
        songStore.setTitle(replaceFName(song.name))
        songStore.setArtist(replaceLName(song.name))
        songStore.setLyric(parseLyric(song.lyric))
        configureStore.setIsActive(false)
        if (loginIn.value) {
            getCollectOfUserId()
                .then((res) => {
                    // 后端统一返回 R，收藏数组在 res.data；接口异常时按空集合处理即可
                    const collected = res.data || []
                    for (const item of collected) {
                        if (item.songId == song.id) {
                            configureStore.setIsActive(true)
                            break
                        }
                    }
                })
                .catch(() => {
                    // 收藏状态查询失败不影响播放，只是不点亮心形图标
                })
        }
    }
}

// 转向歌词页面
function toLyric() {
    router.push({ path: '/lyric' })
}

// 下载音乐
function downloadSong() {
    if (!id.value || id.value == '') {
        notify('当前未选择音乐。', 'error')
        return
    }
    download(url.value)
        .then((res) => {
            const content = res.data
            const eleLink = document.createElement('a')
            eleLink.download = `${artist.value}-${title.value}.mp3`
            eleLink.style.display = 'none'
            // 把字符内容转换成blob地址
            const blob = new Blob([content])
            const objectUrl = URL.createObjectURL(blob)
            eleLink.href = objectUrl
            document.body.appendChild(eleLink)
            eleLink.click()
            document.body.removeChild(eleLink)
            // blob URL 不 revoke 就一直占着整首歌的内存，留一个短延迟再释放
            window.setTimeout(() => {
                URL.revokeObjectURL(objectUrl)
            }, 1000)
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

// 收藏
function collection() {
    if (!id.value || id.value == '') {
        notify('当前未选择音乐。', 'error')
        return
    }
    if (loginIn.value) {
        const params = new URLSearchParams()
        params.append('userId', String(userId.value))
        params.append('type', '0')
        params.append('songId', String(id.value))
        setCollect(params).then((res) => {
            if (res.code == 20000 || res.success === true) {
                configureStore.setIsActive(true)
                notify(res.message || '收藏成功', 'success')
            } else if (res.code == 2) {
                ElMessageBox.confirm('是否取消收藏？', '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                })
                    .then(() => {
                        const songId = id.value
                        delCollectOfUserId(songId as number).then((delRes) => {
                            if (delRes.data === true) {
                                configureStore.setIsActive(false)
                                notify('取消收藏成功', 'success')
                            }
                        })
                    })
                    .catch(() => {
                        ElMessage({
                            type: 'info',
                            message: '已取消删除'
                        })
                    })
            } else {
                notify(res.message || '收藏失败', 'error')
            }
        })
    } else {
        notify('请先登录', 'warning')
    }
}
</script>

<style lang="scss" scoped>
@import "../assets/css/play-bar.scss";
</style>
