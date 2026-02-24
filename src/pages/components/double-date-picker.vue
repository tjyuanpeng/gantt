<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})
const model = defineModel({ type: String })
const start = ref()
const end = ref()
</script>

<template>
  <el-tooltip
    effect="light" trigger="click" pure transition="el-zoom-in-top"
    :stop-popper-mouse-event="false"
    :gpu-acceleration="false"
  >
    <template #content>
      <div class="wrapper">
        <el-date-picker-panel v-model="start" :border="false" />
        <el-date-picker-panel v-model="end" :border="false" />
      </div>
    </template>
    <template #default>
      <el-input v-model="model" v-bind="$attrs" />
    </template>
  </el-tooltip>
</template>

<style lang="scss" scoped>
.wrapper {
  display: flex;
  flex-direction: row;
  align-items: center;
}
</style>
