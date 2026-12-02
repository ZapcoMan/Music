<!--
 * 设置
-->
<template>
    <div class="setting">
        <div class="leftCol">
            <div class="settingsMainHeader">设置</div>
            <ul class="setting-aside">
                <li v-for="item in settingList" :key="item.name" :class="{activeColor: activeName==item.name}"
                    @click="handleClick(item)">
                    {{item.name}}
                </li>
            </ul>
        </div>
        <div class="contentCol">
            <component :is="componentSrc"></component>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, type Component } from 'vue'
import Info from '../components/Info.vue'
import Upload from '../components/Upload.vue'

interface SettingItem {
    name: string
    component: Component
}

const settingList: SettingItem[] = [
    { name: '个人信息', component: Info },
    { name: '修改头像', component: Upload }
]
const activeName = ref('个人信息')
const componentSrc = ref<Component>(Info)

function handleClick(item: SettingItem) {
    activeName.value = item.name
    componentSrc.value = item.component
}
</script>

<style lang="scss" scoped>
@import '../assets/css/setting.scss';
</style>
