<!--
 * 程序主入口
-->
<template>
  <div id="app">
    <SongAudio />
    <router-view></router-view>
  </div>
</template>

<script setup lang="ts">
import SongAudio from './components/SongAudio.vue'
</script>

<style>
</style>
