import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUilts from './date-utils'
import { useOptionsStore } from './use-options'
import { usePlanStore } from './use-plan'

export interface Datum {
  taskId: string
  taskType: 0 | 1
  taskName: string
  stageId: number
  status: number
  priority: number
  startDate: string
  endDate: string
  directors?: any[]
  remark?: string
  taskSource: 0 | 1 | 2
  parentId?: string
  children?: Datum[]
  preNodes?: string[]
  postNodes?: string[]
}

export interface DatumInfo {
  item: Datum
  parent: Datum
  indexPath: number[]
}

export interface GanttTask {
  id: string
  start_date: Date
  end_date: Date
  parent?: string
  open?: boolean
}

const _convertToGanttTask = (i: Datum): GanttTask => ({
  id: i.taskId,
  start_date: DateUilts.toGantt(i.startDate).date(),
  end_date: DateUilts.toGantt(i.endDate).end().date(),
  parent: i.parentId,
  open: true,
})

const convertToGanttTask = (data: any[] = []): GanttTask[] => {
  const list: GanttTask[] = []
  for (const i of data) {
    delete i.businessTypeList
    i.startDate ??= DateUilts.toDatum(dayjs()).string()
    i.endDate ??= DateUilts.toDatum(dayjs()).end().string()
    list.push(_convertToGanttTask(i))
    if (i.children) {
      list.push(...convertToGanttTask(i.children))
    }
  }
  return list
}

const _findDatumInfoById = (root: Datum, id: string, indexPath: number[] = []): DatumInfo | undefined => {
  if (root.taskId === id) {
    return {
      item: root,
      parent: root,
      indexPath: [0],
    }
  }
  for (const [index, item] of (root.children ?? []).entries()) {
    if (item.taskId === id) {
      return {
        item,
        parent: root,
        indexPath: [...indexPath, index],
      }
    }
    if (item.children) {
      const found = _findDatumInfoById(item, id, [...indexPath, index])
      if (found) {
        return found
      }
    }
  }
  return undefined
}

export const useDataStore = defineStore('ganttData', () => {
  const planStore = usePlanStore()
  const optionsStore = useOptionsStore()

  const edit = ref(true)
  watch(edit, (v) => {
    if (!v) {
      planStore.planId ? planStore.getPlan() : planStore.getPlanList()
    }
  })

  watch(() => planStore.plan, () => {
    const ganttTasks = convertToGanttTask(planStore.plan.projectTaskList)
    gantt.clearAll()
    gantt.parse({
      tasks: ganttTasks,
    })
  })

  const findDatumInfoById = (id: string | number): DatumInfo | undefined => {
    const root = {
      taskId: '0',
      children: planStore.plan.projectTaskList,
    } as Datum
    return _findDatumInfoById(root, `${id}`)
  }
  const findDatumById = (id: string | number): Datum | undefined => findDatumInfoById(id)?.item
  const getDatumDisplayIndexById = (id: string) => findDatumInfoById(id)?.indexPath.map(i => i + 1).join('.')

  const addTask = async (parentTaskId: string, datum?: Datum) => {
    datum ??= {
      taskId: `${gantt.uid()}`,
      taskType: 1,
      taskName: '<未命名>',
      stageId: optionsStore.stageOptions[0].value,
      status: 0,
      priority: 2,
      startDate: DateUilts.toDatum().string(),
      endDate: DateUilts.toDatum().end().string(),
      taskSource: 1,
      parentId: parentTaskId,
    }

    const parent = findDatumById(parentTaskId)
    if (!parent) {
      throw new Error(`parent task not found: ${parentTaskId}`)
    }

    if (parentTaskId !== '0') {
      datum.stageId = parent.stageId
      datum.startDate = parent.startDate
      datum.endDate = parent.endDate
      datum.priority = parent.priority
    }
    parent.children ??= []
    parent.children.push(datum)
    await new Promise(resolve => setTimeout(resolve))
    const task = _convertToGanttTask(datum)
    gantt.addTask(task)
    gantt.selectTask(task.id)
    gantt.showTask(task.id)
  }

  const addChildTask = (parentTaskId: string) => {
    return addTask(parentTaskId)
  }

  const addSiblingTask = (taskId: string) => {
    return addTask(findDatumInfoById(taskId)?.parent?.taskId ?? '0')
  }

  const updateTask = (taskId: string, datum?: Datum) => {
    if (datum) {
      const task = gantt.getTask(taskId)
      task.start_date = DateUilts.toGantt(datum.startDate).date()
      task.end_date = DateUilts.toGantt(datum.endDate).end().date()
    }
    gantt.refreshTask(taskId)
  }

  const removeTask = async (taskId: string) => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    parent.children?.splice(parent.children.indexOf(item), 1)
    gantt.deleteTask(item.taskId)
  }

  const moveTaskTo = async (sourceTaskId: string, targetTaskId: string, position: 'head' | 'body' | 'tail') => {
    const source = findDatumInfoById(sourceTaskId)
    const target = findDatumInfoById(targetTaskId)
    if (!source || !target) {
      return
    }
    const si = source.parent.children?.indexOf(source.item) ?? -1
    if (si < 0) {
      return
    }
    source.parent.children!.splice(si, 1)
    const ti = target.parent.children?.indexOf(target.item) ?? -1
    if (ti < 0) {
      return
    }
    if (position === 'body') {
      target.item.children ??= []
      target.item.children.push(source.item)
      gantt.moveTask(sourceTaskId, target.item.children!.length - 1, target.item.taskId)
    } else {
      const i = position === 'head' ? ti : ti + 1
      target.parent.children!.splice(i, 0, source.item)
      gantt.moveTask(sourceTaskId, i, target.parent.taskId)
    }
  }

  const moveTask = async (taskId: string, position: 'up' | 'down' | 'top' | 'bottom') => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    const index = parent.children?.indexOf(item) ?? -1
    if (index < 0 || !parent.children?.length) {
      return
    }
    let target
    let pos: 'head' | 'tail' = 'head'
    switch (position) {
      case 'up':
        target = parent.children[index - 1]
        break
      case 'down':
        target = parent.children[index + 1]
        pos = 'tail'
        break
      case 'top':
        target = parent.children[0]
        break
      case 'bottom':
        target = parent.children[parent.children.length - 1]
        pos = 'tail'
        break
    }
    target && await moveTaskTo(taskId, target.taskId, pos)
  }

  const indentTask = async (taskId: string) => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    const index = parent.children?.indexOf(item) ?? -1
    if (index <= 0) {
      return
    }
    const targetParent = parent.children?.[index - 1]
    if (!targetParent) {
      return
    }
    targetParent.children ??= []
    await moveTaskTo(taskId, targetParent.taskId, 'body')
  }

  const outdentTask = async (taskId: string) => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    const index = parent.children?.indexOf(item) ?? -1
    if (index < 0) {
      return
    }
    const items = parent.children!.splice(index + 1, parent.children!.length - index - 1)
    item.children ??= []
    gantt.batchUpdate(() => {
      items.forEach((i) => {
        item.children!.push(i)
        gantt.moveTask(i.taskId, item.children!.length - 1, item.taskId)
      })
    })
    await moveTaskTo(taskId, parent.taskId, 'tail')
  }

  return {
    edit,
    findDatumById,
    findDatumInfoById,
    getDatumDisplayIndexById,
    addChildTask,
    addSiblingTask,
    updateTask,
    removeTask,
    moveTaskTo,
    moveTask,
    indentTask,
    outdentTask,
  }
})
