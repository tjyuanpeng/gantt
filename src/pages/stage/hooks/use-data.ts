import type { Input as EMI, Output as EMO } from '../components/edit-modal.vue'
import { defineStore } from 'pinia'
import { definePortal } from 'promise-portal'
import DateUilts from '../../gantt-common/utils/date'
import EditModal from '../components/edit-modal.vue'
import { useStageStore } from './use-stage'

export interface Datum {
  taskId: string
  taskType: 0 | 1
  taskSource: 0 | 1 | 2
  startDate: string
  endDate: string
  taskName?: string
  stageId?: number
  status?: number
  priority?: number
  directors?: any[]
  remark?: string
  parentId?: string
  children?: Datum[]
  preNodes?: string[]
  postNodes?: string[]
}

export interface DatumInfo {
  item?: Datum
  parent?: Datum
  index: number
  indexPath?: number[]
}

const _findDatumInfoById = (root: Datum, id: string, indexPath: number[] = []): DatumInfo => {
  if (root.taskId === id) {
    return {
      item: root,
      parent: undefined,
      index: -1,
      indexPath: [0],
    }
  }
  for (const [index, item] of (root.children ?? []).entries()) {
    if (item.taskId === id) {
      return {
        item,
        parent: root,
        index,
        indexPath: [...indexPath, index],
      }
    }
    if (item.children) {
      const found = _findDatumInfoById(item, id, [...indexPath, index])
      if (found.item) {
        return found
      }
    }
  }
  return {
    index: -1,
  }
}

export const useDataStore = defineStore('stageData', () => {
  const [showEditModal] = definePortal<EMO, EMI>(EditModal, { unmountDelay: 200 })
  const stageStore = useStageStore()

  const findDatumInfo = (id: string | number): DatumInfo => {
    const root = {
      taskId: '0',
      children: stageStore.stage,
    } as Datum
    return _findDatumInfoById(root, `${id}`)
  }
  const findDatum = (id: string | number): Datum | undefined => findDatumInfo(id).item
  const getDatumDisplayIndexById = (id: string) => findDatumInfo(id).indexPath?.map(i => i + 1).join('.')

  const addTask = async (parentTaskId: string, reference?: Partial<Datum>) => {
    const parent = findDatum(parentTaskId)
    if (!parent) {
      return
    }
    const { confirm, payload } = await showEditModal({
      type: 'add',
      row: {
        taskType: 0,
        taskSource: 1,
        status: 0,
        startDate: reference?.startDate ?? parent.startDate ?? DateUilts.toDatum().string(),
        endDate: reference?.endDate ?? parent.endDate ?? DateUilts.toDatum().end().string(),
        parentId: parentTaskId,
      },
    })
    if (!confirm) {
      return
    }
    let preNodeId
    if (reference?.taskId) {
      preNodeId = reference.taskId
    } else {
      preNodeId = parent.children?.[parent.children.length - 1]?.taskId
    }
    await stageStore.addTask(payload, preNodeId ?? '-1')
    await stageStore.getStage()
  }

  const addChildTask = (parentTaskId: string) => {
    return addTask(parentTaskId)
  }

  const addSiblingTask = (taskId: string) => {
    const { parent, item } = findDatumInfo(taskId)
    return addTask(parent?.taskId ?? '0', item)
  }

  const removeTask = async (taskId: string) => {
    const { parent, item, index } = findDatumInfo(taskId)
    if (parent && item) {
      parent.children?.splice(index, 1)
      await stageStore.removeTask(taskId)
      await stageStore.getStage()
    }
  }

  const canUpTask = (taskId: string) => {
    const { item, index } = findDatumInfo(taskId)
    return item?.taskSource === 1 && index > 0
  }
  const canDownTask = (taskId: string) => {
    const { parent, item, index } = findDatumInfo(taskId)
    return item?.taskSource === 1 && ((parent?.children?.length ?? 0) - 1 > index)
  }

  const moveTaskTo = async (sourceTaskId: string, targetTaskId: string, position: 'head' | 'body' | 'tail') => {
    const { item: sItem, parent: sParent, index: sIndex } = findDatumInfo(sourceTaskId)
    if (!sItem || !sParent || sIndex < 0) {
      return
    }
    const { item: tItem, parent: tParent, index: tIndex } = findDatumInfo(targetTaskId)
    if (!tItem || !tParent) {
      return
    }
    let preNodeId
    if (position === 'body') {
      sItem.parentId = tItem.taskId
      const pre = tItem.children?.[tItem.children.length - 1]
      preNodeId = pre?.taskId
    } else if (position === 'head') {
      sItem.parentId = tParent.taskId
      const pre = tParent.children?.[tIndex - 1]
      preNodeId = pre?.taskId
    } else if (position === 'tail') {
      sItem.parentId = tParent.taskId
      preNodeId = tItem?.taskId
    }
    await stageStore.moveTask(sItem, preNodeId ?? '-1')
    await stageStore.getStage()
  }

  const moveTask = async (taskId: string, position: 'up' | 'down' | 'top' | 'bottom') => {
    const { parent, index } = findDatumInfo(taskId)
    if (index < 0 || !parent) {
      return
    }
    let target
    let pos: 'head' | 'tail'
    switch (position) {
      case 'up':
        target = parent.children![index - 1]
        pos = 'head'
        break
      case 'down':
        target = parent.children![index + 1]
        pos = 'tail'
        break
      case 'top':
        target = parent.children![0]
        pos = 'head'
        break
      case 'bottom':
        target = parent.children![parent.children!.length - 1]
        pos = 'tail'
        break
    }
    target && await moveTaskTo(taskId, target.taskId, pos)
  }

  const canIndentTask = (taskId: string) => {
    const { parent, item, index } = findDatumInfo(taskId)
    const prev = parent?.children![index - 1]
    if (item && item.taskType === 0 && prev && prev.taskType === 1) {
      return false
    }
    return item && item.taskSource === 1 && index > 0
  }
  const indentTask = async (taskId: string) => {
    const { parent, index } = findDatumInfo(taskId)
    if (index <= 0) {
      return
    }
    await moveTaskTo(taskId, parent!.children![index - 1]!.taskId, 'body')
  }

  const canOutdentTask = (taskId: string) => {
    const { parent, item } = findDatumInfo(taskId)
    return item && item.taskSource === 1 && parent?.taskId !== '0'
  }
  const outdentTask = async (taskId: string) => {
    const { parent, item } = findDatumInfo(taskId)
    if (!item || !parent || parent!.taskId === '0') {
      return
    }
    await moveTaskTo(taskId, parent!.taskId, 'tail')
  }

  return {
    findDatum,
    findDatumInfo,
    getDatumDisplayIndexById,
    addChildTask,
    addSiblingTask,
    removeTask,
    canUpTask,
    canDownTask,
    moveTaskTo,
    moveTask,
    canIndentTask,
    indentTask,
    canOutdentTask,
    outdentTask,
  }
})
