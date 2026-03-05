<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import { More, Plus, Rank } from '@falconix/icons-vue'
import { onMounted, onUnmounted, ref } from 'vue'
import vAutoOperate from '../gantt-common/components/autoOperate'
import ProjectIcon from '../gantt-common/icons/project.vue'
import TaskIcon from '../gantt-common/icons/task.vue'
import DateUtils from '../gantt-common/utils/date'
import { startDrag } from '../gantt-common/utils/drag'
import Toolbar from './components/toolbar.vue'
import { useContextMenuStore } from './hooks/use-context-menu'
import { useDataStore } from './hooks/use-data'
import { useFullscreenStore } from './hooks/use-fullscreen'
import { useGanttStore } from './hooks/use-gantt'
import { useOptionsStore } from './hooks/use-options'
import { usePlanStore } from './hooks/use-plan'
import { usePropsStore } from './hooks/use-props'
import { useTooltipStore } from './hooks/use-tooltip'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

const props = defineProps<{
  projectId: number
}>()

const planStore = usePlanStore()
const dataStore = useDataStore()
const ganttStore = useGanttStore()
const propsStore = usePropsStore()
const tooltipStore = useTooltipStore()
const optionsStore = useOptionsStore()
const fullscreenStore = useFullscreenStore()
const contextMenuStore = useContextMenuStore()
const wrapperRef = ref<HTMLElement>()
const ganttRef = ref<HTMLElement>()
const tableRef = ref<TableInstance>()

onMounted(() => {
  fullscreenStore.init(wrapperRef.value!)
  ganttStore.init(ganttRef.value!, tableRef.value!)
  planStore.projectId = props.projectId
  dataStore.edit = false
  planStore.getPlan()
})
onUnmounted(() => {
  fullscreenStore.deinit()
  ganttStore.deinit()
})
const handleMenu = async (e: MouseEvent, row: any) => {
  await new Promise(resolve => setTimeout(resolve, 100))
  contextMenuStore.hide()
  contextMenuStore.show(e, row)
}
const handleTaksNameInput = (v: string) => {
  propsStore.tableHasError = v.trim() === ''
  if (propsStore.tableHasError) {
    ElMessage.error({ message: '请输入名称', appendTo: fullscreenStore.appendTo })
  }
}
</script>

<template>
  <div ref="wrapperRef" class="wrapper">
    <Toolbar />
    <el-splitter v-loading="planStore.loading" class="splitter" :layout="propsStore.layout as any">
      <el-splitter-panel collapsible>
        <el-table ref="tableRef" class="table" :class="{ edit: dataStore.edit }" v-bind="propsStore.tableProps" :data="planStore.plan.projectTaskList">
          <el-table-column fixed label="序号" width="140" min-width="100">
            <template #default="{ row }">
              <el-icon :data-task-id="row.taskId" :title="row.taskId" :data-parent-id="row.parentId">
                <ProjectIcon v-if="row.taskType === 0" />
                <TaskIcon v-else />
              </el-icon>
              {{ dataStore.getDatumDisplayIndexById(row.taskId) || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="名称" prop="taskName" min-width="200">
            <template #default="{ row }">
              {{ row.taskName || '-' }}
            </template>
            <template #edit="{ row }">
              <el-input
                v-model.lazy="row.taskName" v-auto-operate :class="{ 'task-name-has-error': propsStore.tableHasError }" placeholder="请输入名称" maxlength="30"
                @input="handleTaksNameInput"
              />
            </template>
          </el-table-column>
          <el-table-column label="负责人" width="200" min-width="120">
            <template #default="{ row }">
              {{ optionsStore.getMemberNamesByDatum(row) || '-' }}
            </template>
            <template #edit="{ row }">
              <el-select v-auto-operate v-bind="propsStore.memberProps" :model-value="row.directors?.map((i: any) => i.userId)" :options="optionsStore.memberOptions" :append-to="fullscreenStore.appendTo" @update:model-value="(vs: string[]) => row.directors = vs?.map((v: string) => ({ userId: v }))" />
            </template>
          </el-table-column>
          <el-table-column label="状态" width="200" min-width="100">
            <template #default="{ row }">
              {{ optionsStore.statusOptions.find((i: any) => i.value === row.status)?.label || '-' }}
            </template>
            <template #edit="{ row }">
              <el-select v-model="row.status" v-auto-operate :options="optionsStore.statusOptions" :append-to="fullscreenStore.appendTo" />
            </template>
          </el-table-column>
          <el-table-column label="开始时间" width="200" min-width="100">
            <template #default="{ row }">
              {{ DateUtils.displayDatumDate(row.startDate) || '-' }}
            </template>
            <template #edit="{ row }">
              <div v-auto-operate>
                <el-date-picker v-bind="propsStore.datePickerProps" v-model="row.startDate" :disabled-date="(d: Date) => DateUtils.isAfter(d, row.endDate)" :append-to="fullscreenStore.appendTo" />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="结束时间" width="200" min-width="100">
            <template #default="{ row }">
              {{ DateUtils.displayDatumDate(row.endDate) || '-' }}
            </template>
            <template #edit="{ row }">
              <div v-auto-operate>
                <el-date-picker v-bind="propsStore.datePickerProps" :model-value="row.endDate" :disabled-date="(d: Date) => DateUtils.isBefore(d, row.startDate)" :append-to="fullscreenStore.appendTo" @update:model-value="(d: string) => row.endDate = DateUtils.toDatum(d).end().string()" />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="任务类型" width="200" min-width="100">
            <template #default="{ row }">
              {{ optionsStore.stageOptions.find((i: any) => i.value === row.stageId)?.label || '-' }}
            </template>
            <template #edit="{ row }">
              <el-select v-model="row.stageId" v-auto-operate placeholder="请选择任务类型" :options="optionsStore.stageOptions" :append-to="fullscreenStore.appendTo" />
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="200" min-width="100">
            <template #default="{ row }">
              {{ optionsStore.priorityOptions.find((i: any) => i.value === row.priority)?.label || '-' }}
            </template>
            <template #edit="{ row }">
              <el-select v-model="row.priority" v-auto-operate :options="optionsStore.priorityOptions" :append-to="fullscreenStore.appendTo" />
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
                  tableRef?.setCurrentRow(row)
                  const { source, target, position } = await startDrag(e)
                  await dataStore.moveTaskTo(source, target, position)
                  tableRef?.setCurrentRow(row)
                }"
              />
              <el-button
                :icon="More"
                circle
                @click="
                  (e: MouseEvent) => {
                    handleMenu(e, row);
                  }
                "
              />
            </template>
          </el-table-column>
          <template #empty>
            <div v-if="dataStore.edit">
              <el-button :icon="Plus" @click="dataStore.addChildTask('0')">
                添加节点
              </el-button>
            </div>
            <div v-else>
              暂无数据
            </div>
          </template>
        </el-table>
      </el-splitter-panel>
      <el-splitter-panel collapsible>
        <div ref="ganttRef" class="gantt" :class="{ edit: dataStore.edit }" v-bind="tooltipStore.props" />
      </el-splitter-panel>
    </el-splitter>
  </div>
</template>

<style lang="scss" scoped>
.wrapper {
  width: 100%;
  height: 100%;
  padding-top: 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;

  &:fullscreen {
    padding: 12px;
    background-color: #fff;
  }
}
.splitter {
  flex: 1;
  height: 1px;

  :deep(.el-splitter-panel) {
    overflow: hidden;
    overscroll-behavior: contain;
  }
}
.table {
  height: calc(100% - 18px);
  border-radius: unset;

  &.edit {
    :deep(th.el-table__cell) {
      background-color: #e6f4ff;
    }
  }

  .task-name-has-error {
    :deep(.el-input__wrapper) {
      box-shadow: 0 0 0 1px var(--el-color-danger) inset;
    }
  }

  :deep(.el-scrollbar__wrap) {
    overscroll-behavior: none;
  }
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
    padding: 0 0 0 12px;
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
    box-shadow: inset 0 3px 0 0 var(--el-color-primary) !important;
  }
  :deep(.el-table__row.dragover-body td.el-table__cell) {
    transition: none;
    background: #bae0ff;
  }
  :deep(.el-table__row.dragover-tail td.el-table__cell) {
    transition: none;
    background: linear-gradient(to bottom, #fff, #bae0ff);
    box-shadow: inset 0 -3px 0 0 var(--el-color-primary) !important;
  }
}
.drag-handler {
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

  &.edit {
    :deep(.gantt_task_scale) {
      background-color: #e6f4ff;
    }
  }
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
