<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import { Delete, Plus } from '@falconix/icons-vue'
import dayjs from 'dayjs'
import Contextmenu from './contextmenu.vue'
import { useGanttDataStore } from './use-data'
import { useGantt } from './use-gantt'
import { useOptions } from './use-options'
import { useTable } from './use-table'
import { useZoom } from './use-zoom'

const { init: iniGantt, deinit: deinitGantt } = useGantt()
const { init: initTable, deinit: deinitTable, props: tableProps } = useTable()
const { planListOptions, statusOptions, priorityOptions, taskTypeOptions, personTreeData } = useOptions()
const dataStore = useGanttDataStore()
const { props: zoomProps } = useZoom()

const tableRef = ref<TableInstance | null>(null)
const ganttRef = ref<HTMLElement | null>(null)
onMounted(async () => {
  initTable(tableRef)
  iniGantt(ganttRef)
  dataStore.projectId = '3071'
})
onUnmounted(() => {
  deinitGantt()
  deinitTable()
})
const contextmenuRef = ref<InstanceType<typeof Contextmenu> | null>(null)

const edit = ref(true)

const addTask = () => {
  dataStore.data.push({
    id: 123,
    text: '',
    type: undefined,
    businessType: undefined,
    parent: '0',
    open: true,
    start_date: '',
    end_date: '',
    priority: '',
    remark: '',
    status: '0',
    taskSource: 1,
    director: [],
    businessTypeList: [],
    systemId: undefined,
    systemParent: '0',
    directors: [],
    directorName: '',
    foldLinkId: null,
    phaseTemplateId: '',
    updateDataTime: null,
    erpDetaill: null,
  })
}
</script>

<template>
  <div class="toolbar">
    <el-input v-model="dataStore.projectId" style="width: 120px" />
    <el-select
      v-model="dataStore.planId"
      style="width: 200px"
      :options="planListOptions"
    />
    <el-switch v-model="edit" active-text="edit" />
    <el-button type="primary" @click="addTask">
      添加任务
    </el-button>
    <el-segmented v-bind="zoomProps" style="margin-left: auto" />
  </div>
  <div class="wrapper">
    <el-splitter class="splitter">
      <el-splitter-panel>
        <el-table ref="tableRef" class="table" v-bind="tableProps" :data="dataStore.data" @row-contextmenu="(row: any, column: unknown, e: MouseEvent) => contextmenuRef?.showContextmenu(row, column, e)">
          <el-table-column prop="taskId" label=" " fixed width="140" />
          <el-table-column label="阶段名称" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-input v-model="row.taskName" placeholder="请输入阶段名称" maxlength="50" />
              </template>
              <template v-else>
                {{ row.taskName || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="负责人" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-tree-select
                  v-model="row.directors"
                  :data="personTreeData"
                  multiple
                  clearable
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  placeholder="请选择负责人"
                  style="width: 100%"
                />
              </template>
              <template v-else>
                {{ row.directorName || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-select
                  v-model="row.status"
                  placeholder="请选择状态"
                  style="width: 100%"
                  :options="statusOptions"
                />
              </template>
              <template v-else>
                {{ statusOptions.find((i: any) => i.value === row.status)?.label || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="开始时间" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-date-picker
                  v-model="row.startDate"
                  type="date"
                  style="width: 100%;"
                  placeholder="请选择开始时间"
                />
              </template>
              <template v-else>
                {{ row.startDate ? dayjs(row.startDate).format('YYYY-MM-DD') : '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="结束时间" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-date-picker
                  v-model="row.endDate"
                  type="date"
                  style="width: 100%;"
                  placeholder="请选择结束时间"
                />
              </template>
              <template v-else>
                {{ row.endDate ? dayjs(row.endDate).format('YYYY-MM-DD') : '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="任务类型" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-select
                  v-model="row.businessType"
                  placeholder="请选择任务类型"
                  style="width: 100%"
                  :options="taskTypeOptions"
                />
              </template>
              <template v-else>
                {{ taskTypeOptions.find((i: any) => i.value === row.businessType)?.label || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-select v-model="row.priority" placeholder="请选择优先级" style="width: 100%" :options="priorityOptions" />
              </template>
              <template v-else>
                {{ priorityOptions.find((i: any) => i.value === row.priority)?.label || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="备注" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-input v-model="row.remark" placeholder="请输入备注" maxlength="50" />
              </template>
              <template v-else>
                {{ row.remark || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column v-if="edit" label="操作" fixed="right" width="120">
            <template #default="{ row }">
              <el-button v-if="row.taskSource !== 2" :icon="Plus" circle />
              <el-button v-if="row.taskSource === 1" :icon="Delete" circle />
            </template>
          </el-table-column>
        </el-table>
      </el-splitter-panel>
      <el-splitter-panel>
        <div ref="ganttRef" class="gantt" />
      </el-splitter-panel>
    </el-splitter>
  </div>
  <Contextmenu ref="contextmenuRef" />
  <div class="info">
    <div>
      <h3>data:</h3>
      <pre>{{ JSON.stringify(dataStore.data, null, 2) }}</pre>
    </div>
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
  height: 500px;
  padding: 20px;
  box-sizing: border-box;
}
.toolbar {
  display: flex;
  gap: 12px;
  padding: 20px;
}
.splitter {
  :deep(.el-splitter-bar) {
    margin: 0 4px;
  }
}
.table {
  height: calc(100% - 17px);
  border-radius: unset;
  --el-border-color: transparent;

  :deep(.cell > .el-select) {
    margin-left: -12px;
  }
  :deep(.cell > .el-input) {
    margin-left: -12px;
  }
  :deep(th.el-table__cell) {
    background-color: #fff;
  }
  :deep(.el-table__header) {
    height: 50px;
  }
  :deep(.el-table__inner-wrapper::before) {
    background-color: transparent;
  }
  :deep(.cell) {
    white-space: nowrap;
  }
  :deep(.el-table__row) {
    height: 50px;
  }
}
.ccell {
  width: 100%;
  height: 23px;
  background-color: lightblue;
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
