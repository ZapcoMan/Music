<!--
 * 程序主入口
-->
<template>
  <div id="app">
    <the-header />
    <router-view class="music-content"/>
    <song-audio/>
    <the-aside/>
    <play-bar/>
    <scroll-top/>
    <the-footer/>
  </div>
</template>

<script setup lang="ts">
import TheHeader from './components/TheHeader.vue'
import ScrollTop from './components/ScrollTop.vue'
import TheFooter from './components/TheFooter.vue'
import SongAudio from './components/SongAudio.vue'
import TheAside from './components/TheAside.vue'
import PlayBar from './components/PlayBar.vue'
</script>

<style lang="scss" scoped>
@import './assets/css/app.scss';
</style>
