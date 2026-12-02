<!--
 * 搜索歌曲
-->
<template>
    <div class="search-songs">
       <album-content :songList="listOfSongs"></album-content>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useSongStore } from '../../store/song'
import { usePlayer } from '../../composables/usePlayer'
import AlbumContent from '../AlbumContent.vue'

const songStore = useSongStore()
const { getSong } = usePlayer()

const listOfSongs = computed(() => songStore.listOfSongs)

onMounted(() => {
    getSong()
})
</script>

<style lang="scss" scoped>
@import '../../assets/css/search-songs.scss';
</style>
