<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import type { Input as EMI, Output as EMO } from './edit-modal.vue'
import { Back, Bottom, CloseBold, Delete, DocumentAdd, DocumentCopy, Download, Edit, FullScreen, More, Plus, Rank, Right, Select, Top, Upload } from '@falconix/icons-vue'
import { definePortal } from 'promise-portal'
import vAutoOperate from './autoOperate'
import DateUtils from './date-utils'
import EditModal from './edit-modal.vue'
import Horizontal from './icons/horizontal.vue'
import ProjectIcon from './icons/project.vue'
import TaskIcon from './icons/task.vue'
import ToTop from './icons/to-top.vue'
import Vertical from './icons/vertical.vue'
import { useDataStore } from './use-data'
import { useDragStore } from './use-drag'
import { useGanttStore } from './use-gantt'
import { useOptionsStore } from './use-options'
import { usePlanStore } from './use-plan'
import { usePropsStore } from './use-props'
import { useTableStore } from './use-table'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

const [showEditModal] = definePortal<EMO, EMI>(EditModal, { appendTo: () => document.fullscreenElement ?? document.body as any })

const planStore = usePlanStore()
const ganttStore = useGanttStore()
const tableStore = useTableStore()
const optionsStore = useOptionsStore()
const dataStore = useDataStore()
const propsStore = usePropsStore()
const dragStore = useDragStore()

const wrapperRef = ref<HTMLElement>()
const tableRef = ref<TableInstance>()
const ganttRef = ref<HTMLElement>()
const toggleFullscreen = () => document.fullscreenElement ? document.exitFullscreen() : wrapperRef.value?.requestFullscreen()

onMounted(() => {
  tableStore.init(tableRef.value!)
  ganttStore.init(ganttRef.value!)
  planStore.projectId = '41'
})
onUnmounted(() => {
  ganttStore.deinit()
  tableStore.deinit()
})

const beforeEnterEdit = (scope: any) => {
  if (scope.column.property === 'taskName' && scope.row.taskSource !== 1) {
    return false
  }
  if (scope.column.property === 'taskType' && scope.row.taskSource !== 1) {
    return false
  }
  return dataStore.edit
}
const confirmDeleteNode = async (row: any) => {
  await ElMessageBox.confirm('如果该节点下包含子节点,会一并删除，确定要删除这个节点吗？', { title: '确定删除', type: 'warning', appendTo: wrapperRef.value })
  await dataStore.removeTask(row.taskId)
}
const confirmDeletePlan = async () => {
  await ElMessageBox.confirm('确定要删除当前计划吗？', { title: '确定删除', type: 'warning', appendTo: wrapperRef.value })
  await planStore.deletePlan()
  await planStore.getPlanList()
}
</script>

<template>
  <div ref="wrapperRef" class="wrapper">
    <div class="toolbar">
      <div class="left">
        <el-select v-if="!dataStore.edit" v-model="planStore.planId" style="width: 180px" :options="planStore.planListOptions" :append-to="wrapperRef" placeholder=" " />
        <el-input v-else v-model="planStore.plan.planName" placeholder="请输入计划名称" style="width: 180px" maxlength="30" />
      </div>
      <div class="middle">
        <el-segmented v-bind="propsStore.zoomProps" />
        <el-segmented v-bind="propsStore.layoutProps">
          <template #default="{ item }">
            <el-icon style="font-size: 20px; vertical-align: middle">
              <Horizontal v-if="item.value === 'horizontal'" />
              <Vertical v-if="item.value === 'vertical'" />
            </el-icon>
          </template>
        </el-segmented>
        <el-button class="fs-btn" @click="toggleFullscreen">
          <el-icon><FullScreen /></el-icon>&nbsp;全屏模式
        </el-button>
      </div>
      <div class="right">
        <template v-if="!dataStore.edit">
          <el-dropdown split-button :disabled="planStore.canDoNothing" :reference-element-props="{ disabled: !planStore.canEdit }" :append-to="wrapperRef" @click="dataStore.edit = !dataStore.edit">
            <el-icon><Edit /></el-icon>&nbsp;编辑当前计划
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  :disabled="!planStore.canNew" :icon="DocumentAdd"
                  @click="async () => {
                    await planStore.addPlan()
                    dataStore.edit = true
                  }"
                >
                  新增计划
                </el-dropdown-item>
                <el-dropdown-item
                  :disabled="!planStore.canClone" :icon="DocumentCopy"
                  @click="async () => {
                    await planStore.clonePlan()
                    dataStore.edit = true
                  }"
                >
                  克隆当前计划
                </el-dropdown-item>
                <el-dropdown-item divided :icon="Upload" :disabled="!planStore.canExport" @click="planStore.exportPlan">
                  导出当前计划
                </el-dropdown-item>
                <el-dropdown-item divided :icon="Delete" :disabled="!planStore.canDelete" @click="confirmDeletePlan">
                  删除当前计划
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button :icon="CloseBold" @click="dataStore.edit = !dataStore.edit">
            退出编辑模式
          </el-button>
          <el-button
            :icon="Select" type="primary"
            @click="async () => {
              await planStore.savePlan()
              dataStore.edit = false
            }"
          >
            保存当前计划
          </el-button>
        </template>
      </div>
    </div>
    <el-splitter v-loading="planStore.loading" class="splitter" :layout="propsStore.layout as any">
      <el-splitter-panel>
        <el-table ref="tableRef" class="table" v-bind="tableStore.props" :data="planStore.plan.projectTaskList" edit-trigger="click" :before-enter-edit="beforeEnterEdit">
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
                  const { source, target, position } = await dragStore.startDrag(e)
                  await dataStore.moveTaskTo(source, target, position)
                  tableRef?.setCurrentRow(row)
                }"
              />
              <el-dropdown trigger="click" :persistent="false" :append-to="wrapperRef">
                <el-button :icon="More" circle />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      :icon="Edit"
                      @click="async () => {
                        const { confirm, payload } = await showEditModal({ type: 'update', row })
                        confirm && Object.assign(row, payload)
                      }"
                    >
                      编辑节点
                    </el-dropdown-item>
                    <el-dropdown-item divided :icon="Plus" @click="() => dataStore.addChildTask(row.taskId)">
                      添加下级节点
                    </el-dropdown-item>
                    <el-dropdown-item :icon="Plus" @click="() => dataStore.addSiblingTask(row.taskId)">
                      添加同级节点
                    </el-dropdown-item>
                    <el-dropdown-item divided :icon="Right" :disabled="row.taskSource !== 1" @click="dataStore.indentTask(row.taskId)">
                      降级
                    </el-dropdown-item>
                    <el-dropdown-item :icon="Back" :disabled="row.taskSource !== 1" @click="dataStore.outdentTask(row.taskId)">
                      升级
                    </el-dropdown-item>
                    <el-dropdown-item
                      divided :icon="ToTop" :disabled="row.taskSource !== 1" @click="async () => {
                        await dataStore.moveTask(row.taskId, 'top')
                        tableRef?.setCurrentRow(row)
                      }"
                    >
                      上移到顶
                    </el-dropdown-item>
                    <el-dropdown-item
                      :icon="Top" :disabled="row.taskSource !== 1" @click="async () => {
                        await dataStore.moveTask(row.taskId, 'up')
                        tableRef?.setCurrentRow(row)
                      }"
                    >
                      上移
                    </el-dropdown-item>
                    <el-dropdown-item
                      :icon="Bottom" :disabled="row.taskSource !== 1" @click="async () => {
                        await dataStore.moveTask(row.taskId, 'down')
                        tableRef?.setCurrentRow(row)
                      }"
                    >
                      下移
                    </el-dropdown-item>
                    <el-dropdown-item
                      :icon="Download" :disabled="row.taskSource !== 1" @click="async () => {
                        await dataStore.moveTask(row.taskId, 'bottom')
                        tableRef?.setCurrentRow(row)
                      }"
                    >
                      下移到底
                    </el-dropdown-item>
                    <el-dropdown-item divided :disabled="row.taskSource !== 1" :icon="Delete" @click="() => confirmDeleteNode(row)">
                      删除节点
                    </el-dropdown-item>
                  </el-dropdown-menu>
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
