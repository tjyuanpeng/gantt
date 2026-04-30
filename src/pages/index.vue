<script setup lang="ts">
import { ref } from 'vue'
import Plan from './plan/index.vue'

const projectId = ref(41)
</script>

<template>
  <Plan :project-id="projectId" />
</template>

<style lang="scss" scoped>
.tabs {
  height: 100%;

  :deep(.el-tab-pane) {
    height: 100%;
  }
}
</style>
