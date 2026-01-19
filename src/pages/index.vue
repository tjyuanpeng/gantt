<script setup lang="ts">
import { gantt } from 'dhtmlx-gantt'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

const data = [
  { id: 1, text: 'Project #2', start_date: '01-04-2025', duration: 18, progress: 0.4, open: true },
  { id: 2, text: 'Task #1', start_date: '02-04-2025', duration: 8, progress: 0.6, parent: 1 },
  { id: 3, text: 'Task #2', start_date: '11-04-2025', duration: 8, progress: 0.6, parent: 1 },
]
window.__data = data
const container = ref<HTMLDivElement | null>(null)
onMounted(() => {
  gantt.init(container.value!)
  gantt.parse({
    tasks: data,
    links: [
      { id: 1, source: 1, target: 2, type: '1' },
      { id: 2, source: 2, target: 3, type: '0' },
    ],
  })
  gantt.attachEvent('onTaskSelected', (id) => {
    console.log('# onTaskSelected', id)
  })
  gantt.attachEvent('onAfterTaskDrag', (id, mode) => {
    console.log('# onAfterTaskDrag', id, mode)
  })
  gantt.attachEvent('onTaskOpened', (id) => {
    console.log('# onTaskOpened', id)
  })
  gantt.attachEvent('onTaskClosed', (id) => {
    console.log('# onTaskClosed', id)
  })
})
onUnmounted(() => {
  gantt.destructor()
  container.value && (container.value.innerHTML = '')
})
const onTableExpandChange = (_row: any, expandedRows: any[]) => {
  console.log('# onTableExpandChange', expandedRows)
}
</script>

<template>
  <div class="wrapper">
    <el-table class="my-table" :data="data" @expand-change="onTableExpandChange">
      <el-table-column prop="id" label="id" />
      <el-table-column prop="text" label="task name" />
      <el-table-column prop="start_date" label="start_date" :formatter="(row: any) => row.start_date" />
      <el-table-column prop="duration" label="duration" />
      <el-table-column prop="progress" label="progress" />
      <el-table-column prop="open" label="open" />
      <el-table-column prop="parent" label="parent" />
    </el-table>
    <div ref="container" class="my-gantt" />
  </div>
</template>

<style lang="scss" scoped>
.wrapper {
  height: 600px;
  padding: 20px;
  display: flex;
  justify-content: flex-start;
  align-items: stretch;
}
.my-table {
  width: 40%;
}
.my-gantt {
  flex: 1;
}
</style>
