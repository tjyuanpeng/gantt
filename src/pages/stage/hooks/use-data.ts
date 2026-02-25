import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUilts from '../utils/date'
import { useOptionsStore } from './use-options'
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
  const stageStore = useStageStore()
  const optionsStore = useOptionsStore()

  watch(() => stageStore.stage, (v) => {
    console.log('stageStore.stage', v)
  }, { deep: true, flush: 'post' })

  const findDatumInfo = (id: string | number): DatumInfo => {
    const root = {
      taskId: '0',
      children: stageStore.stage,
    } as Datum
    return _findDatumInfoById(root, `${id}`)
  }
  const findDatum = (id: string | number): Datum | undefined => findDatumInfo(id).item
  const getDatumDisplayIndexById = (id: string) => findDatumInfo(id).indexPath?.map(i => i + 1).join('.')

  const addTask = async (parentTaskId: string, index?: number, reference?: Partial<Datum>) => {
    const parent = findDatum(parentTaskId)
    if (!parent) {
      return
    }
    parent.children ??= []
    index ??= parent.children.length
    reference ??= parent
    const datum: Datum = {
      taskId: `${gantt.uid()}`,
      taskType: 0,
      taskSource: 1,
      taskName: '<未命名>',
      stageId: reference.stageId ?? optionsStore.stageOptions[0]?.value,
      status: 0,
      priority: reference.priority ?? 2,
      startDate: reference.startDate ?? DateUilts.toDatum().string(),
      endDate: reference.endDate ?? DateUilts.toDatum().end().string(),
      parentId: parentTaskId,
    }
    parent.children.splice(index, 0, datum)
  }

  const addChildTask = (parentTaskId: string) => {
    return addTask(parentTaskId)
  }

  const addSiblingTask = (taskId: string) => {
    const { parent, item, index } = findDatumInfo(taskId)
    return addTask(parent?.taskId ?? '0', index + 1, item)
  }

  const removeTask = async (taskId: string) => {
    const { parent, item, index } = findDatumInfo(taskId)
    if (parent && item) {
      parent.children?.splice(index, 1)
    }
  }

  const moveTaskTo = async (sourceTaskId: string, targetTaskId: string, position: 'head' | 'body' | 'tail') => {
    const { item: sItem, parent: sParent, index: sIndex } = findDatumInfo(sourceTaskId)
    if (!sItem || !sParent || sIndex < 0) {
      return
    }
    sParent.children!.splice(sIndex, 1)
    const { item: tItem, parent: tParent, index: tIndex } = findDatumInfo(targetTaskId)
    if (!tItem) {
      return
    }
    if (position === 'body') {
      tItem.children ??= []
      tItem.children.push(sItem)
    } else if (tParent) {
      const i = position === 'head' ? tIndex : tIndex + 1
      tParent.children!.splice(i, 0, sItem)
    }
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

  const indentTask = async (taskId: string) => {
    const { parent, index } = findDatumInfo(taskId)
    if (index <= 0) {
      return
    }
    await moveTaskTo(taskId, parent!.children![index - 1]!.taskId, 'body')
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
    moveTaskTo,
    moveTask,
    indentTask,
    outdentTask,
  }
})
