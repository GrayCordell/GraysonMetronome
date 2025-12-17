<script setup lang="ts">
import { useRouter } from 'vue-router'
import { computed } from 'vue'

/**
 * Description: Contains the main frame for the app, and the two main components (TheNavBar and .content)
 * Notes:
 */
const router = useRouter()
const currentRoute = computed(() => router.currentRoute.value)
</script>

<template>
  <div class="app-layout">
    <div v-if="currentRoute.name" class="content">
      <router-view />
    </div>
  </div>
</template>

<style lang="postcss" scoped>
$black: black;

.app-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
}

.content {
  display: flex;
  flex-direction: row;
  overflow: hidden;
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 1px solid $black;
}
</style>
