<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import { More, Plus, Rank, Upload } from '@falconix/icons-vue'
import { onMounted, ref } from 'vue'
import vAutoOperate from '../gantt-common/components/autoOperate'
import ProjectIcon from '../gantt-common/icons/project.vue'
import TaskIcon from '../gantt-common/icons/task.vue'
import DateUtils from '../gantt-common/utils/date'
import { startDrag } from '../gantt-common/utils/drag'
import { useContextMenuStore } from './hooks/use-context-menu'
import { useDataStore } from './hooks/use-data'
import { useOptionsStore } from './hooks/use-options'
import { usePropsStore } from './hooks/use-props'
import { useStageStore } from './hooks/use-stage'

const props = defineProps<{
  projectId: number
}>()

const stageStore = useStageStore()
const optionsStore = useOptionsStore()
const dataStore = useDataStore()
const propsStore = usePropsStore()
const contextMenuStore = useContextMenuStore()

const wrapperRef = ref<HTMLElement>()
const tableRef = ref<TableInstance>()

onMounted(() => {
  contextMenuStore.init(wrapperRef.value!, tableRef.value!)
  stageStore.projectId = props.projectId
})

const handleMenu = async (e: MouseEvent, row: any) => {
  await new Promise(resolve => setTimeout(resolve, 100))
  contextMenuStore.hide()
  contextMenuStore.show(e, row)
}
</script>

<template>
  <div ref="wrapperRef" class="wrapper">
    <div class="toolbar">
      <div class="right">
        <el-button :icon="Upload" :disabled="!stageStore.canExport" @click="stageStore.exportStage">
          导出阶段
        </el-button>
      </div>
    </div>
    <el-table ref="tableRef" v-loading="stageStore.loading" class="table" :class="{ edit: stageStore.canEdit }" v-bind="propsStore.tableProps" :data="stageStore.stage">
      <el-table-column fixed label="序号" width="140" min-width="100">
        <template #default="{ row }">
          <el-icon :data-task-id="row.taskId" :title="row.taskId" :data-parent-id="row.parentId">
            <ProjectIcon v-if="row.taskType === 0" />
            <TaskIcon v-else />
          </el-icon>
          {{ dataStore.getDatumDisplayIndexById(row.taskId) || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="名称" prop="taskName" min-width="100">
        <template #default="{ row }">
          {{ row.taskName || '-' }}
        </template>
        <template #edit="{ row }">
          <el-input v-model.lazy="row.taskName" v-auto-operate placeholder="请输入名称" maxlength="30" />
        </template>
      </el-table-column>
      <el-table-column label="负责人" width="200" min-width="120">
        <template #default="{ row }">
          {{ optionsStore.getMemberNamesByDatum(row) || '-' }}
        </template>
        <template #edit="{ row }">
          <el-select v-auto-operate v-bind="propsStore.memberProps" :model-value="row.directors?.map((i: any) => i.userId)" :options="optionsStore.memberOptions" :append-to="wrapperRef" @update:model-value="(vs: string[]) => row.directors = vs?.map((v: string) => ({ userId: v }))" />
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
            <el-date-picker v-bind="propsStore.datePickerProps" v-model="row.startDate" :disabled-date="(d: Date) => DateUtils.isAfter(d, row.endDate)" :append-to="wrapperRef" />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="结束时间" width="200" min-width="100">
        <template #default="{ row }">
          {{ DateUtils.displayDatumDate(row.endDate) || '-' }}
        </template>
        <template #edit="{ row }">
          <div v-auto-operate>
            <el-date-picker v-bind="propsStore.datePickerProps" :model-value="row.endDate" :disabled-date="(d: Date) => DateUtils.isBefore(d, row.startDate)" :append-to="wrapperRef" @update:model-value="(d: string) => row.endDate = DateUtils.toDatum(d).end().string()" />
          </div>
        </template>
      </el-table-column>
      <el-table-column v-if="stageStore.canEdit" label="操作" fixed="right" width="120" min-width="120">
        <template #default="{ row }">
          <el-button
            :icon="Rank" circle class="drag-handler" :disabled="row.taskSource !== 1"
            @mousedown="async (e: MouseEvent) => {
              const { source, target, position } = await startDrag(e)
              await dataStore.moveTaskTo(source, target, position)
              tableRef?.setCurrentRow(row)
            }"
          />
          <el-button :icon="More" circle @click=" (e: MouseEvent) => handleMenu(e, row)" />
        </template>
      </el-table-column>
      <template #empty>
        <el-button v-if="stageStore.canEdit && !stageStore.loading" :icon="Plus" @click="dataStore.addChildTask('0')">
          添加节点
        </el-button>
        <div v-else>
          &nbsp;
        </div>
      </template>
    </el-table>
  </div>
</template>

<style lang="scss" scoped>
.wrapper {
  width: 100%;
  height: 100%;
  padding: 12px 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.toolbar {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
  .right {
    margin-left: auto;
    display: flex;
    justify-content: end;
    align-items: center;
    gap: 12px;
  }
}
.table {
  height: 100%;
  border-radius: unset;

  &.edit {
    :deep(th.el-table__cell) {
      background-color: #e6f4ff;
    }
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
</style>
