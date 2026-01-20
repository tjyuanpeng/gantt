<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import dayjs from 'dayjs'
import { useGantt } from './use-gantt'
import { useGanttDataStore } from './use-gantt-data'
import { useTable } from './use-table'
import { useZoom } from './use-zoom'

const { init: iniGantt, deinit: deinitGantt, gantt, openAllTasks } = useGantt()
const dataStore = useGanttDataStore()
const { init: initTable, deinit: deinitTable, props: tableProps } = useTable()
const { props: zoomProps } = useZoom()

const tableRef = ref<TableInstance | null>(null)
const ganttRef = ref<HTMLElement | null>(null)
onMounted(() => {
  initTable(tableRef)
  iniGantt(ganttRef)
  gantt.parse({
    tasks: dataStore.tasks,
    links: dataStore.links,
  })
  openAllTasks()
})
onUnmounted(() => {
  deinitGantt()
  deinitTable()
})
</script>

<template>
  <div class="wrapper">
    <div class="toolbar">
      <el-segmented style="margin-left: auto; margin-right: 12px;" v-bind="zoomProps" />
      <el-button>edit</el-button>
    </div>
    <el-splitter class="splitter">
      <el-splitter-panel>
        <el-table ref="tableRef" class="table" :data="dataStore.tasks" v-bind="tableProps">
          <el-table-column prop="id" label="id" />
          <el-table-column prop="text" label="task name">
            <template #default="{ row }">
              {{ row.text }}--123
            </template>
          </el-table-column>
          <el-table-column prop="start_date" label="start_date" :formatter="(row: any) => dayjs(row.start_date).format('YYYY-MM-DD')" />
          <el-table-column prop="duration" label="duration" />
          <el-table-column prop="progress" label="progress" />
          <el-table-column prop="parent" label="parent" />
        </el-table>
      </el-splitter-panel>
      <el-splitter-panel>
        <div ref="ganttRef" class="gantt" />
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
  height: 400px;
  padding: 20px;
  box-sizing: border-box;
}
.toolbar {
  display: flex;
}
.table {
  height: calc(100% - 15px);

  :deep(.el-table__header) {
    height: 50px;
  }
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
