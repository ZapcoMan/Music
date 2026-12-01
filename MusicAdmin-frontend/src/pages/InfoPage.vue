<!--
 *  首页统计页面
-->
<template>
    <div style="padding: 20px;">
        <el-row :gutter="20" class="mgb20">
            <el-col :span="6">
                <el-card>
                    <div class="grid-content">
                        <div class="grid-cont-center" style="color: #DC143C;">
                            <div class="grid-num">{{ consumerCount }}</div>
                            <div><i class="iconfont icon-r-team" style="font-size: 25px;"> 用户总数</i></div>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="grid-content">
                        <div class="grid-cont-center" style="color: #6495ED;">
                            <div class="grid-num">{{ songCount }}</div>
                            <div>
                                <i class="iconfont icon-r-paper" style="font-size: 25px;"> 歌曲总数</i></div>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="grid-content">
                        <div class="grid-cont-center" style="color: #2E8B57;">
                            <div class="grid-num">{{ singerCount }}</div>
                            <div>
                                <i class="iconfont icon-r-love" style="font-size: 25px;"> 歌手数量</i>
                            </div>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card>
                    <div class="grid-content">
                        <div class="grid-cont-center" style="color: #DAA520;">
                            <div class="grid-num">{{ songListCount }}</div>
                            <div>
                                <i class="iconfont icon-r-list" style="font-size: 25px;"> 歌单数量</i>
                            </div>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <el-row :gutter="20" class="mgb20">
            <el-col :span="12">
                <h3 class="mgb20"><i class="iconfont icon-r-find" style="font-size: 28px;"></i> 用户性别比例</h3>
                <div style="background-color:white">
                    <EChart :option="consumerSexOption" />
                </div>
            </el-col>
            <el-col :span="12">
                <h3 class="mgb20"><i class="iconfont icon-r-find" style="font-size: 28px;"></i> 歌曲类型分布</h3>
                <div style="background-color:white">
                    <EChart :option="songStyleOption" />
                </div>
            </el-col>
        </el-row>
        <el-row :gutter="20" class="mgb20">
            <el-col :span="12">
                <h3 class="mgb20"><i class="iconfont icon-r-find" style="font-size: 28px;"></i> 歌手性别比例</h3>
                <div style="background-color:white">
                    <EChart :option="singerSexOption" />
                </div>
            </el-col>
            <el-col :span="12">
                <h3 class="mgb20"><i class="iconfont icon-r-find" style="font-size: 28px;"></i> 歌手国籍分布</h3>
                <div style="background-color:white">
                    <EChart :option="countryOption" />
                </div>
            </el-col>
        </el-row>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { EChartsOption } from 'echarts'
import EChart from '@/components/EChart.vue'
import { getStatisticsOverview } from '@/api'
import { errorMessage } from '@/utils/common'
import type { StatisticsGroup } from '@/types'

// 四个总数
const consumerCount = ref(0)
const songCount = ref(0)
const singerCount = ref(0)
const songListCount = ref(0)

// 用户性别比例（男/女）
const consumerSexMale = ref(0)
const consumerSexFemale = ref(0)

// 歌手性别比例（女/男/组合/不明）
const singerSexFemale = ref(0)
const singerSexMale = ref(0)
const singerSexGroup = ref(0)
const singerSexUnknown = ref(0)

// 歌手国籍分布（固定桶，缺失也显示为 0）
const COUNTRIES = ['中国', '韩国', '日本', '美国', '新加坡', '意大利', '马来西亚', '西班牙']
const countryCount = ref<Record<string, number>>({})

// 歌曲类型分布（固定桶）
const SONG_STYLES = ['华语', '粤语', '欧美', '日韩', 'BGM', '轻音乐', '乐器']
const songStyleCount = ref<Record<string, number>>({})

const consumerSexOption = computed<EChartsOption>(() => ({
    color: ['#87cefa', '#ffc0cb'],
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, left: 'center' },
    series: [{
        type: 'pie',
        radius: '55%',
        center: ['50%', '45%'],
        data: [
            { name: '男', value: consumerSexMale.value },
            { name: '女', value: consumerSexFemale.value }
        ]
    }]
}))

const singerSexOption = computed<EChartsOption>(() => ({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, left: 'center' },
    series: [{
        type: 'pie',
        radius: '55%',
        center: ['50%', '45%'],
        data: [
            { name: '女', value: singerSexFemale.value },
            { name: '男', value: singerSexMale.value },
            { name: '组合', value: singerSexGroup.value },
            { name: '不明', value: singerSexUnknown.value }
        ]
    }]
}))

const songStyleOption = computed<EChartsOption>(() => ({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, bottom: 30, top: 20 },
    xAxis: { type: 'category', data: SONG_STYLES },
    yAxis: { type: 'value' },
    series: [{
        type: 'bar',
        barMaxWidth: 40,
        data: SONG_STYLES.map((s) => songStyleCount.value[s] || 0)
    }]
}))

const countryOption = computed<EChartsOption>(() => ({
    color: ['#f4d03f'],
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, bottom: 30, top: 20 },
    xAxis: { type: 'category', data: COUNTRIES },
    yAxis: { type: 'value' },
    series: [{
        type: 'bar',
        barMaxWidth: 40,
        data: COUNTRIES.map((c) => countryCount.value[c] || 0)
    }]
}))

/** 按分组原值取该标签的行数 */
function countOf(groups: StatisticsGroup[] | undefined, label: string): number {
    let count = 0
    ;(groups || []).forEach((item) => {
        if (String(item.label) === label) {
            count += item.total || 0
        }
    })
    return count
}

/** 把分组原值按「包含」归进图表桶 */
function containsCount(groups: StatisticsGroup[] | undefined, keyword: string): number {
    let count = 0
    ;(groups || []).forEach((item) => {
        if (item.label && item.label.indexOf(keyword) > -1) {
            count += item.total || 0
        }
    })
    return count
}

/**
 * 四个总数与三张分布图都取自后端的 count/group by，
 * 出参只有几十个数字，不把整表拉进浏览器。
 */
function getOverview(): void {
    getStatisticsOverview()
        .then((res) => {
            const d = res.data || ({} as NonNullable<typeof res.data>)
            consumerCount.value = d.consumerTotal || 0
            songCount.value = d.songTotal || 0
            singerCount.value = d.singerTotal || 0
            songListCount.value = d.songListTotal || 0
            // 性别码到中文标签的映射属于图表口径，留在页面里而不是写进 SQL
            consumerSexMale.value = countOf(d.consumerSex, '1')
            consumerSexFemale.value = countOf(d.consumerSex, '0')
            singerSexFemale.value = countOf(d.singerSex, '0')
            singerSexMale.value = countOf(d.singerSex, '1')
            singerSexGroup.value = countOf(d.singerSex, '2')
            singerSexUnknown.value = countOf(d.singerSex, '3')
            COUNTRIES.forEach((c) => {
                countryCount.value[c] = containsCount(d.singerLocation, c)
            })
            SONG_STYLES.forEach((s) => {
                songStyleCount.value[s] = containsCount(d.songListStyle, s)
            })
        })
        .catch((err) => {
            // 统计失败必须可见：接口一挂页面不能只显示四个 0
            ElMessage({ type: 'error', message: errorMessage(err) || '统计数据加载失败' })
        })
}

onMounted(() => {
    getOverview()
})
</script>

<style scoped>
.grid-content {
    display: flex;
    align-items: center;
    height: 100px;
}

.grid-cont-center {
    flex: 1;
    text-align: center;
    font-size: 14px;
    color: darkgray;
}

.grid-num {
    font-size: 42px;
    font-weight: bold;
}
</style>
