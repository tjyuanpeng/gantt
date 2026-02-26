<script setup lang="ts">
import { ref } from 'vue'
import Plan from './plan/index.vue'
import Stage from './stage/index.vue'

const activeName = ref('stage')
const projectId = ref(41)
</script>

<template>
  <el-tabs v-model="activeName" class="tabs">
    <el-tab-pane label="stage" name="stage">
      <Stage :project-id="projectId" />
    </el-tab-pane>
    <el-tab-pane label="plan" name="plan">
      <Plan :project-id="projectId" />
    </el-tab-pane>
  </el-tabs>
</template>

<style lang="scss" scoped>
.tabs {
  height: 100%;

  :deep(.el-tab-pane) {
    height: 100%;
  }
}
</style>
