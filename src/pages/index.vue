<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import { Delete, Plus } from '@falconix/icons-vue'
import { gantt } from 'dhtmlx-gantt'
import Contextmenu from './contextmenu.vue'
import DateUtils from './date-utils'
import { useDataStore } from './use-data'
import { useGanttStore } from './use-gantt'
import { useOptionsStore } from './use-options'
import { usePlanStore } from './use-plan'
import { useTableStore } from './use-table'
import { useZoomStore } from './use-zoom'

const planStore = usePlanStore()
const ganttStore = useGanttStore()
const tableStore = useTableStore()
const optionsStore = useOptionsStore()
const dataStore = useDataStore()
const zoomStore = useZoomStore()

const tableRef = ref<TableInstance | null>(null)
const ganttRef = ref<HTMLElement | null>(null)
onMounted(async () => {
  tableStore.init(tableRef)
  ganttStore.init(ganttRef)
  planStore.projectId = '41'
})
onUnmounted(() => {
  ganttStore.deinit()
  tableStore.deinit()
})
const contextmenuRef = ref<InstanceType<typeof Contextmenu> | null>(null)

const edit = ref(true)
watch(edit, () => {
  gantt.config.readonly = !edit.value
  gantt.render()
})
</script>

<template>
  <div class="toolbar">
    <el-select
      v-model="planStore.planId"
      style="width: 200px"
      :options="planStore.planListOptions"
    />
    <el-button @click="edit = !edit">
      编辑当前计划
    </el-button>
    <el-button>
      删除当前计划
    </el-button>
    <el-button>
      新增计划
    </el-button>
    <el-button>
      导入计划
    </el-button>
    <el-button>
      导出计划
    </el-button>
  </div>
  <div class="toolbar">
    <el-input placeholder="计划名称" style="width: 200px" />
    <el-button @click="dataStore.addTask()">
      添加任务
    </el-button>
    <el-button>
      退出编辑模式
    </el-button>
    <el-button>
      保存当前计划
    </el-button>
    <el-segmented v-bind="zoomStore.props" style="margin-left: auto" />
  </div>
  <div class="wrapper">
    <el-splitter class="splitter">
      <el-splitter-panel>
        <el-table ref="tableRef" class="table" v-bind="tableStore.props" :data="dataStore.data" @row-contextmenu="(row: any, column: unknown, e: MouseEvent) => contextmenuRef?.showContextmenu(row, column, e)">
          <el-table-column fixed width="60" />
          <el-table-column label="类型" width="120">
            <template #default="{ row }">
              <template v-if="edit && row.taskSource === 1">
                <el-select v-model="row.taskType" placeholder="请选择类型" :options="optionsStore.taskTypeOptions" />
              </template>
              <template v-else>
                {{ optionsStore.taskTypeOptions.find((i: any) => i.value === row.taskType)?.label || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="阶段名称" width="200">
            <template #default="{ row }">
              <template v-if="edit && row.taskSource === 1">
                <el-input
                  v-model="row.taskName"
                  placeholder="请输入阶段名称"
                  maxlength="30"
                  @change="() => dataStore.updateTask(row)"
                />
              </template>
              <template v-else>
                {{ row.taskName || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="前序节点" width="200">
            <template #default="{ row }">
              {{ row.preNodes || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="后序节点" width="200">
            <template #default="{ row }">
              {{ row.postNodes || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="负责人" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-tree-select
                  :data="optionsStore.personTreeData"
                  :model-value="row.directors?.map((i: any) => i.userId)"
                  multiple
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  placeholder="请选择负责人"
                  @update:model-value="(val: any) => row.directors = val.map((i: any) => ({ userId: i }))"
                />
              </template>
              <template v-else>
                {{ optionsStore.getPersonNamesByDatum(row) || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-select v-model="row.status" placeholder="请选择状态" :options="optionsStore.statusOptions" @change="() => dataStore.updateTask(row, true)" />
              </template>
              <template v-else>
                {{ optionsStore.statusOptions.find((i: any) => i.value === row.status)?.label || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="开始时间" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-date-picker v-model="row.startDate" type="date" :clearable="false" :value-format="DateUtils.datumDateFormat" placeholder="请选择开始时间" @change="() => dataStore.updateTask(row, true)" />
              </template>
              <template v-else>
                {{ DateUtils.displayDatumDate(row.startDate) || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="结束时间" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-date-picker v-model="row.endDate" type="date" :clearable="false" :value-format="DateUtils.datumDateFormat" placeholder="请选择结束时间" @change="() => dataStore.updateTask(row, true)" />
              </template>
              <template v-else>
                {{ DateUtils.displayDatumDate(row.endDate) || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="任务类型" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-select v-model="row.stageId" placeholder="请选择任务类型" :options="optionsStore.stageTypeOptions" />
              </template>
              <template v-else>
                {{ optionsStore.stageTypeOptions.find((i: any) => i.value === row.stageId)?.label || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-select v-model="row.priority" placeholder="请选择优先级" :options="optionsStore.priorityOptions" />
              </template>
              <template v-else>
                {{ optionsStore.priorityOptions.find((i: any) => i.value === row.priority)?.label || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column label="备注" width="200">
            <template #default="{ row }">
              <template v-if="edit">
                <el-input v-model.lazy="row.remark" placeholder="请输入备注" maxlength="50" />
              </template>
              <template v-else>
                {{ row.remark || '-' }}
              </template>
            </template>
          </el-table-column>
          <el-table-column v-if="edit" label="操作" fixed="right" width="120">
            <template #default="{ row }">
              <el-button v-if="row.taskSource !== 2" :icon="Plus" circle @click="dataStore.addTask(row)" />
              <el-button v-if="row.taskSource === 1" :icon="Delete" circle @click="dataStore.removeTask(row.taskId)" />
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
    <!-- <div>
      <h3>data:</h3>
      <pre>{{ JSON.stringify(dataStore.data, null, 2) }}</pre>
    </div> -->
    <!-- <div>
      <h3>tasks:</h3>
      <pre>{{ JSON.stringify(dataStore.tasks, null, 2) }}</pre>
    </div> -->
    <div>
      <h3>links:</h3>
      <pre>{{ JSON.stringify(dataStore.links, null, 2) }}</pre>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.toolbar {
  display: flex;
  gap: 12px;
  padding: 20px 20px 0;
}
.wrapper {
  width: 100%;
  height: 500px;
  padding: 20px;
  box-sizing: border-box;
}
.splitter {
  :deep(.el-splitter-bar) {
    margin: 0 3px;
  }
}
.table {
  height: calc(100% - 18px);
  border-radius: unset;
  --el-border-color: transparent;

  :deep(.cell > .el-select) {
    width: 100%;
    margin-left: -12px;
  }
  :deep(.cell > .el-input) {
    width: 100%;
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
  :deep(.el-input__prefix) {
    display: none;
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
  :deep(.gantt_task_drag) {
    height: 100%;
  }
  :deep(.gantt_selected) {
    background-color: var(--el-color-primary-light-9);
  }
  :deep(.weekend) {
    background-color: #f8f9fa;
  }
  :deep(.task-noStart) {
    background-color: #999999;
  }
  :deep(.task-in-progress) {
    background-color: #267dff;
  }
  :deep(.task-delayed) {
    background-color: #ff6868;
  }
  :deep(.task-completed) {
    background-color: #09be00;
  }
  :deep(.gantt_task_content) {
    padding: 0 16px;
    box-sizing: border-box;
    text-align: left;
    text-wrap: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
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
