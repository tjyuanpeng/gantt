<script setup lang="ts">
import { gantt } from 'dhtmlx-gantt'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

const tasks = reactive([
  { id: 1, text: 'Project #2', start_date: '01-04-2025', duration: 18, progress: 0.4 },
  { id: 2, text: 'Task #1', start_date: '02-04-2025', duration: 8, progress: 0.6, parent: 1 },
  { id: 3, text: 'Task #2', start_date: '11-04-2025', duration: 8, progress: 0.6, parent: 1 },
])
const links = ref<any[]>([
  { id: 1, source: 1, target: 2, type: '1' },
  { id: 2, source: 2, target: 3, type: '0' },
])

const update = () => {
  links.value = gantt.getLinks()
}

const container = ref<HTMLDivElement | null>(null)
onMounted(() => {
  gantt.config.layout = {
    rows: [
      {
        cols: [
          { view: 'timeline', scrollX: 'scrollHor', scrollY: 'scrollVer' },
          { view: 'scrollbar', id: 'scrollVer' },
        ],
      },
      { view: 'scrollbar', id: 'scrollHor', height: 20 },
    ],
  }
  gantt.config.scale_height = 40
  gantt.config.row_height = 40

  gantt.init(container.value!)
  gantt.parse({
    tasks,
    links: links.value,
  })
  gantt.batchUpdate(() => {
    gantt.eachTask((task) => {
      gantt.open(task.id)
    })
  })
  gantt.attachEvent('onAfterTaskDrag', (id, mode) => {
    console.log('# onAfterTaskDrag', id, mode)
    update()
  })
  gantt.attachEvent('onTaskOpened', (id) => {
    console.log('# onTaskOpened', id)
    update()
  })
  gantt.attachEvent('onTaskClosed', (id) => {
    console.log('# onTaskClosed', id)
    update()
  })
  gantt.attachEvent('onDataRender', () => {
    console.log('# onDataRender')
  })
  gantt.attachEvent('onGanttRender', () => {
    console.log('# onGanttRender')
  })
  gantt.attachEvent('onAfterLinkAdd', () => {
    update()
  })
})
onUnmounted(() => {
  gantt.destructor()
  container.value && (container.value.innerHTML = '')
})
const onTableExpandChange = (_row: any, expandedRows: any[]) => {
  console.log('# onTableExpandChange', expandedRows)
}
const test = () => {
  tasks[0]!.text = 'Project #2 (updated)'
  gantt.refreshData()
}
</script>

<template>
  <el-button @click="test">
    test
  </el-button>
  <div class="wrapper">
    <el-splitter class="my-splitter">
      <el-splitter-panel>
        <el-table class="my-table" :data="tasks" @expand-change="onTableExpandChange">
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
        <div ref="container" class="my-gantt" />
      </el-splitter-panel>
    </el-splitter>
  </div>
  <div class="info">
    <div>
      <h3>tasks:</h3>
      <pre>{{ JSON.stringify(tasks, null, 2) }}</pre>
    </div>
    <div>
      <h3>links:</h3>
      <pre>{{ JSON.stringify(links, null, 2) }}</pre>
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
.my-splitter {
  // border: 1px solid #dfe0e1;
}
.my-table {
}
.my-gantt {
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
