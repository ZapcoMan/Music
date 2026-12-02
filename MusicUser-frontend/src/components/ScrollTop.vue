<!--
 * 滚动条
-->
<template>
    <div class="scroll-top" @click="returnTop">
        <div class="box-in"></div>
    </div>
</template>

<script setup lang="ts">
function returnTop() {
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
}
</script>

<style lang="scss" scoped>
@import '../assets/css/scroll-top.scss';
</style>
