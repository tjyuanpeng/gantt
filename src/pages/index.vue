<script setup lang="ts">
import { ref } from 'vue'
import Plan from './plan/index.vue'
import Stage from './stage/index.vue'

const activeName = ref('plan')
const projectId = ref(41)
</script>

<template>
  <el-tabs v-model="activeName" class="tabs">
    <el-tab-pane label="stage" name="stage">
      <Stage v-if="activeName === 'stage'" :project-id="projectId" />
    </el-tab-pane>
    <el-tab-pane label="plan" name="plan">
      <Plan v-if="activeName === 'plan'" :project-id="projectId" />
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
