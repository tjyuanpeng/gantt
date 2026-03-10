<script setup lang="ts">
import type { DropdownInstance } from '@falconix/fep'
import type { Input as EMI, Output as EMO } from './edit-modal.vue'
import { Back, Bottom, Delete, Download, Plus, Right, Top } from '@falconix/icons-vue'
import { definePortal, usePortalContext } from 'promise-portal'
import { onMounted, ref } from 'vue'
import AddSubNode from '../../gantt-common/icons/add-sub-node.vue'
import Edit from '../../gantt-common/icons/edit.vue'
import ToTop from '../../gantt-common/icons/to-top.vue'
import { useContextMenuStore } from '../hooks/use-context-menu'
import { useDataStore } from '../hooks/use-data'
import { useFullscreenStore } from '../hooks/use-fullscreen'
import { useGanttStore } from '../hooks/use-gantt'
import EditModal from './edit-modal.vue'

export interface Input {
  x: number
  y: number
  row: any
}
const props = defineProps<Input>()
const { resolve } = usePortalContext<void>()
const dataStore = useDataStore()
const ganttStore = useGanttStore()
const fullscreenStore = useFullscreenStore()
const contextMenuStore = useContextMenuStore()
const [showEditModal] = definePortal<EMO, EMI>(EditModal, { unmountDelay: 200, appendTo: () => (document.fullscreenElement ?? document.body) as HTMLElement })

const triggerRef = ref({
  getBoundingClientRect: () => DOMRect.fromRect({
    x: props.x,
    y: props.y,
  }),
})
const dropdownRef = ref<DropdownInstance>()
onMounted(() => {
  dropdownRef.value && (contextMenuStore.dropdownRef = dropdownRef.value)
  dropdownRef.value?.handleOpen()
})

const confirmDeleteNode = async (row: any) => {
  await ElMessageBox.confirm('如果该节点下包含子节点,会一并删除，确定要删除这个节点吗？', { title: '确定删除', type: 'warning', appendTo: (document.fullscreenElement ?? document.body) as HTMLElement })
  await dataStore.removeTask(row.taskId)
}
</script>

<template>
  <el-dropdown
    ref="dropdownRef"
    virtual-triggering
    trigger="contextmenu"
    placement="bottom-start"
    :show-arrow="false"
    :virtual-ref="triggerRef"
    :popper-options="{ modifiers: [{ name: 'offset', options: { offset: [0, 0] } }, { name: 'preventOverflow', options: { padding: 200 } }] }"
    :append-to="fullscreenStore.appendTo"
    @visible-change="(visible) => !visible && resolve()"
  >
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item
          :icon="Edit"
          @click="async () => {
            const { confirm, payload } = await showEditModal({ type: 'update', row })
            // eslint-disable-next-line vue/no-mutating-props
            confirm && Object.assign(row, payload)
          }"
        >
          编辑节点
        </el-dropdown-item>
        <el-dropdown-item divided :icon="AddSubNode" @click="() => dataStore.addChildTask(row.taskId)">
          添加下级节点
        </el-dropdown-item>
        <el-dropdown-item :icon="Plus" @click="() => dataStore.addSiblingTask(row.taskId)">
          添加同级节点
        </el-dropdown-item>
        <el-dropdown-item divided :icon="Right" :disabled="!dataStore.canIndentTask(row.taskId)" @click="dataStore.indentTask(row.taskId)">
          降级
        </el-dropdown-item>
        <el-dropdown-item :icon="Back" :disabled="!dataStore.canOutdentTask(row.taskId)" @click="dataStore.outdentTask(row.taskId)">
          升级
        </el-dropdown-item>
        <el-dropdown-item
          divided :icon="ToTop" :disabled="!dataStore.canUpTask(row.taskId)" @click="async () => {
            await dataStore.moveTask(row.taskId, 'top')
            ganttStore.tableRef?.setCurrentRow(row)
          }"
        >
          上移到顶
        </el-dropdown-item>
        <el-dropdown-item
          :icon="Top" :disabled="!dataStore.canUpTask(row.taskId)" @click="async () => {
            await dataStore.moveTask(row.taskId, 'up')
            ganttStore.tableRef?.setCurrentRow(row)
          }"
        >
          上移
        </el-dropdown-item>
        <el-dropdown-item
          :icon="Bottom" :disabled="!dataStore.canDownTask(row.taskId)" @click="async () => {
            await dataStore.moveTask(row.taskId, 'down')
            ganttStore.tableRef?.setCurrentRow(row)
          }"
        >
          下移
        </el-dropdown-item>
        <el-dropdown-item
          :icon="Download" :disabled="!dataStore.canDownTask(row.taskId)" @click="async () => {
            await dataStore.moveTask(row.taskId, 'bottom')
            ganttStore.tableRef?.setCurrentRow(row)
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
