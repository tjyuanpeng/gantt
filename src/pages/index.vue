<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import { gantt } from 'dhtmlx-gantt'
import { useGanttStore } from './use-gantt'
import { useGanttDataStore } from './use-gantt-data'
import { useGanttTableStore } from './use-gantt-table'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

const ganttStore = useGanttStore()
const dataStore = useGanttDataStore()
const tableStore = useGanttTableStore()

const tableRef = ref<TableInstance | null>(null)
const containerRef = ref<HTMLElement | null>(null)
onMounted(() => {
  tableStore.init(tableRef)
  ganttStore.init(containerRef)
  ganttStore.gantt.parse({
    tasks: dataStore.tasks,
    links: dataStore.links,
  })
})
onUnmounted(() => {
  ganttStore.deinit()
})
</script>

<template>
  <div class="wrapper">
    <el-splitter class="splitter">
      <el-splitter-panel>
        <el-table
          ref="tableRef" class="table" highlight-current-row :data="dataStore.tasks"
        >
          <el-table-column prop="id" label="id" />
          <el-table-column prop="text" label="task name" />
          <el-table-column prop="start_date" label="start_date" :formatter="(row: any) => gantt.date.date_to_str('%Y-%m-%d')(row.start_date)" />
          <el-table-column prop="duration" label="duration" />
          <el-table-column prop="progress" label="progress" />
          <el-table-column prop="$open" label="$open" />
          <el-table-column prop="parent" label="parent" />
        </el-table>
      </el-splitter-panel>
      <el-splitter-panel>
        <div ref="containerRef" class="gantt" />
      </el-splitter-panel>
    </el-splitter>
  </div>
  <div class="info">
    <div>
      <h3>tasks:</h3>
      <pre>{{ JSON.stringify(dataStore.tasks, null, 2) }}</pre>
    </div>
    <div>
      <h3>links:</h3>
      <pre>{{ JSON.stringify(dataStore.links, null, 2) }}</pre>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.wrapper {
  width: 100%;
  height: 600px;
  padding: 20px;
  box-sizing: border-box;
}
.gantt {
  width: 100%;
  height: 100%;
  border: none;

  :deep(.gantt_layout_root) {
    border: none;
  }
}
.info {
  padding: 0 40px 0;
  display: flex;
  align-items: stretch;

  > * {
    flex: 1;
  }
}
</style>
