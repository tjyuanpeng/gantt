<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import { More, Rank } from '@falconix/icons-vue'
import vAutoOperate from './components/autoOperate'
import NodeMenu from './components/node-menu.vue'
import Toolbar from './components/toolbar.vue'
import { useDataStore } from './hooks/use-data'
import { useGanttStore } from './hooks/use-gantt'
import { useOptionsStore } from './hooks/use-options'
import { usePlanStore } from './hooks/use-plan'
import { usePropsStore } from './hooks/use-props'
import ProjectIcon from './icons/project.vue'
import TaskIcon from './icons/task.vue'
import DateUtils from './utils/date'
import { startDrag } from './utils/drag'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

const planStore = usePlanStore()
const ganttStore = useGanttStore()
const optionsStore = useOptionsStore()
const dataStore = useDataStore()
const propsStore = usePropsStore()

const wrapperRef = ref<HTMLElement>()
const tableRef = ref<TableInstance>()
const ganttRef = ref<HTMLElement>()

onMounted(() => {
  ganttStore.init(ganttRef.value!, tableRef.value!)
  planStore.projectId = '41'
})
onUnmounted(() => {
  ganttStore.deinit()
})
</script>

<template>
  <div ref="wrapperRef" class="wrapper">
    <Toolbar :wrapper-ref="wrapperRef" />
    <el-splitter v-loading="planStore.loading" class="splitter" :layout="propsStore.layout as any">
      <el-splitter-panel>
        <el-table ref="tableRef" class="table" v-bind="propsStore.tableProps" :data="planStore.plan.projectTaskList">
          <el-table-column fixed label="序号" width="140" min-width="100">
            <template #default="{ row }">
              <el-icon :data-task-id="row.taskId" :title="row.taskId" :data-parent-id="row.parentId">
                <ProjectIcon v-if="row.taskType === 0" />
                <TaskIcon v-else />
              </el-icon>
              {{ dataStore.getDatumDisplayIndexById(row.taskId) || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="名称" prop="taskName" width="200" min-width="100">
            <template #default="{ row }">
              {{ row.taskName || '-' }}
            </template>
            <template #edit="{ row }">
              <el-input v-model="row.taskName" v-auto-operate placeholder="请输入名称" maxlength="30" />
            </template>
          </el-table-column>
          <el-table-column label="负责人" width="200" min-width="120">
            <template #default="{ row }">
              {{ optionsStore.getMemberNamesByDatum(row) || '-' }}
            </template>
            <template #edit="{ row }">
              <el-select v-auto-operate :model-value="row.directors?.map((i: any) => i.userId)" :options="optionsStore.memberOptions" multiple filterable collapse-tags collapse-tags-tooltip placeholder="请选择负责人" :append-to="wrapperRef" @update:model-value="(vs: string[]) => row.directors = vs?.map((v: string) => ({ userId: v }))" />
            </template>
          </el-table-column>
          <el-table-column label="状态" width="200" min-width="100">
            <template #default="{ row }">
              {{ optionsStore.statusOptions.find((i: any) => i.value === row.status)?.label || '-' }}
            </template>
            <template #edit="{ row }">
              <el-select v-model="row.status" v-auto-operate :options="optionsStore.statusOptions" :append-to="wrapperRef" />
            </template>
          </el-table-column>
          <el-table-column label="开始时间" width="200" min-width="100">
            <template #default="{ row }">
              {{ DateUtils.displayDatumDate(row.startDate) || '-' }}
            </template>
            <template #edit="{ row }">
              <div v-auto-operate>
                <el-date-picker v-model="row.startDate" type="date" :clearable="false" :editable="false" :disabled-date="(d: Date) => DateUtils.isAfter(d, row.endDate)" :value-format="DateUtils.datumDateFormat" :append-to="wrapperRef" />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="结束时间" width="200" min-width="100">
            <template #default="{ row }">
              {{ DateUtils.displayDatumDate(row.endDate) || '-' }}
            </template>
            <template #edit="{ row }">
              <div v-auto-operate>
                <el-date-picker :model-value="row.endDate" type="date" :clearable="false" :editable="false" :disabled-date="(d: Date) => DateUtils.isBefore(d, row.startDate)" :value-format="DateUtils.datumDateFormat" :append-to="wrapperRef" @update:model-value="(d: string) => row.endDate = DateUtils.toDatum(d).end().string()" />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="任务类型" width="200" min-width="100">
            <template #default="{ row }">
              {{ optionsStore.stageOptions.find((i: any) => i.value === row.stageId)?.label || '-' }}
            </template>
            <template #edit="{ row }">
              <el-select v-model="row.stageId" v-auto-operate placeholder="请选择任务类型" :options="optionsStore.stageOptions" :append-to="wrapperRef" />
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="200" min-width="100">
            <template #default="{ row }">
              {{ optionsStore.priorityOptions.find((i: any) => i.value === row.priority)?.label || '-' }}
            </template>
            <template #edit="{ row }">
              <el-select v-model="row.priority" v-auto-operate :options="optionsStore.priorityOptions" :append-to="wrapperRef" />
            </template>
          </el-table-column>
          <el-table-column label="备注" width="200" min-width="100">
            <template #default="{ row }">
              {{ row.remark || '-' }}
            </template>
            <template #edit="{ row }">
              <el-input v-model.lazy="row.remark" v-auto-operate placeholder="请输入备注" maxlength="50" />
            </template>
          </el-table-column>
          <el-table-column v-if="dataStore.edit" label="操作" fixed="right" width="120" min-width="120">
            <template #default="{ row }">
              <el-button
                :icon="Rank" circle class="drag-handler" :disabled="row.taskSource !== 1"
                @mousedown="async (e: MouseEvent) => {
                  const { source, target, position } = await startDrag(e)
                  await dataStore.moveTaskTo(source, target, position)
                  tableRef?.setCurrentRow(row)
                }"
              />
              <el-dropdown trigger="click" :persistent="false" :append-to="wrapperRef">
                <el-button :icon="More" circle />
                <template #dropdown>
                  <NodeMenu :row="row" :table-ref="tableRef" :wrapper-ref="wrapperRef" />
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
      </el-splitter-panel>
      <el-splitter-panel>
        <div ref="ganttRef" class="gantt" />
      </el-splitter-panel>
    </el-splitter>
  </div>
</template>

<style lang="scss" scoped>
.wrapper {
  width: 100%;
  height: 100%;
  padding: 12px 12px 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;

  .fs-btn {
    font-weight: normal;
    color: var(--el-text-color-primary);
    background-color: var(--el-fill-color-light);
    border-color: var(--el-fill-color-light);

    &:hover {
      color: var(--el-text-color-primary);
      background-color: var(--el-fill-color-dark);
    }
  }

  &:fullscreen {
    background-color: #fff;

    .fs-btn {
      color: #fff;
      background-color: var(--el-color-primary);
      border-color: var(--el-color-primary);
    }
  }
}
.toolbar {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }

  .left {
    display: flex;
    justify-content: start;
    gap: 12px;
  }
  .middle {
    display: flex;
    justify-content: center;
    gap: 12px;
  }
  .right {
    display: flex;
    justify-content: end;
    align-items: center;
    gap: 12px;
  }
}
.splitter {
  flex: 1;
  height: 1px;

  :deep(.el-splitter-panel) {
    overflow: hidden;
  }
}
.table {
  height: calc(100% - 18px);
  border-radius: unset;

  :deep(.el-table__inner-wrapper::before) {
    background-color: transparent;
  }
  :deep(.el-table__header) {
    height: 50px;
  }
  :deep(.el-table__row) {
    height: 50px;
  }
  :deep(.el-table__row.current-row td.el-table__cell) {
    box-shadow:
      inset 0 1px 0 0 var(--el-color-primary),
      inset 0 -1px 0 0 var(--el-color-primary);
  }
  :deep(.el-table__row.current-row td.el-table__cell:first-child) {
    box-shadow:
      inset 0 1px 0 0 var(--el-color-primary),
      inset 0 -1px 0 0 var(--el-color-primary),
      inset 2px 0 0 0 var(--el-color-primary);
  }
  :deep(.el-table__row td:first-child .cell) {
    padding: 0 0 0 4px;
  }
  :deep(.cell.cell-editing) {
    padding: 0;
  }
  :deep(input, textarea) {
    font-family: inherit;
  }
  :deep(.cell .el-input) {
    width: 100%;
  }
  :deep(.cell .el-input .el-input__wrapper) {
    padding: 1px 11px 1px 12px;
  }
  :deep(.el-input__prefix) {
    display: none;
  }

  :deep(.el-table__row.drag-disabled) {
    opacity: 0.3;
  }
  :deep(.el-table__row td.el-table__cell) {
    transition: none;
  }
  :deep(.el-table__row.dragover-head td.el-table__cell) {
    transition: none;
    background: linear-gradient(to top, #fff, #bae0ff);
    box-shadow: inset 0 3px 0 0 var(--el-color-primary);
  }
  :deep(.el-table__row.dragover-body td.el-table__cell) {
    transition: none;
    background: #bae0ff;
  }
  :deep(.el-table__row.dragover-tail td.el-table__cell) {
    transition: none;
    background: linear-gradient(to bottom, #fff, #bae0ff);
    box-shadow: inset 0 -3px 0 0 var(--el-color-primary);
  }
}
.drag-handler {
  margin-right: 12px;
  cursor: move;

  &.is-disabled {
    cursor: not-allowed;
    pointer-events: none;
  }
}
.gantt {
  width: 100%;
  height: 100%;
  border: none;

  :deep(.gantt_layout_root) {
    border: none;
  }
  :deep(.gantt_task_scale) {
    background-color: #f5f6fa;
    color: #848691;
  }
  :deep(.gantt_task_drag) {
    height: 100%;
    cursor: ew-resize;
  }
  :deep(.gantt_task_row.gantt_selected) {
    background-color: var(--el-color-primary-light-9);
  }
  :deep(.gantt_task_row.gantt_selected > .gantt_task_cell) {
    box-shadow:
      inset 0 1px 0 0 var(--el-color-primary),
      inset 0 -1px 0 0 var(--el-color-primary);
  }

  :deep(.gantt_task_cell.weekend) {
    background-color: #f8f9fa;
  }
  :deep(.task-not-start) {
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
</style>

<style lang="scss">
.gantt_tooltip_content {
  display: flex;
  flex-direction: column;
  gap: 4px;

  > div {
    display: flex;
    gap: 12px;

    > *:nth-child(1) {
      width: 5em;
      text-align: right;
    }
    > *:nth-child(2) {
      flex: 1;
      max-width: 200px;
      word-break: break-all;
      white-space: normal;
    }
  }
}
</style>
