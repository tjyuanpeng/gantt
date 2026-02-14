<script setup lang="ts">
import type { TableInstance } from '@falconix/fep'
import type { Input as EMI, Output as EMO } from './edit-modal.vue'
import { Back, Bottom, Delete, Download, Edit, Plus, Right, Top } from '@falconix/icons-vue'
import { definePortal } from 'promise-portal'
import { useDataStore } from '../hooks/use-data'
import AddSubNode from '../icons/add-sub-node.vue'
import ToTop from '../icons/to-top.vue'
import EditModal from './edit-modal.vue'

interface Props {
  row: any
  tableRef?: TableInstance
  wrapperRef?: HTMLElement
}
const props = defineProps<Props>()
const [showEditModal] = definePortal<EMO, EMI>(EditModal, { unmountDelay: 200, appendTo: () => document.fullscreenElement ?? document.body as any })
const dataStore = useDataStore()

const confirmDeleteNode = async (row: any) => {
  await ElMessageBox.confirm('如果该节点下包含子节点,会一并删除，确定要删除这个节点吗？', { title: '确定删除', type: 'warning', appendTo: props.wrapperRef })
  await dataStore.removeTask(row.taskId)
}
</script>

<template>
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
