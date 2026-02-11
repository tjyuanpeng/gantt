import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUilts from './date-utils'
import { useOptionsStore } from './use-options'
import { usePlanStore } from './use-plan'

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

export interface GanttTask {
  id: string
  start_date: Date
  end_date: Date
  parent?: string
  open?: boolean
}

const toGanttTask = (i: Datum): GanttTask => ({
  id: i.taskId,
  start_date: DateUilts.toGantt(i.startDate).date(),
  end_date: DateUilts.toGantt(i.endDate).end().date(),
  parent: i.parentId,
  open: true,
})

const toGanttTaskList = (data: any[] = []): GanttTask[] => {
  const list: GanttTask[] = []
  for (const i of data) {
    delete i.businessTypeList
    i.startDate ??= DateUilts.toDatum(dayjs()).string()
    i.endDate ??= DateUilts.toDatum(dayjs()).end().string()
    list.push(toGanttTask(i))
    if (i.children) {
      list.push(...toGanttTaskList(i.children))
    }
  }
  return list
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

export const useDataStore = defineStore('ganttData', () => {
  const planStore = usePlanStore()
  const optionsStore = useOptionsStore()

  const edit = ref(false)
  watch(edit, (v) => {
    if (!v) {
      planStore.planId ? planStore.getPlan() : planStore.getPlanList()
    }
  })

  watch(() => planStore.plan, () => {
    const ganttTasks = toGanttTaskList(planStore.plan.projectTaskList)
    gantt.clearAll()
    gantt.parse({
      tasks: ganttTasks,
    })
  })

  const findDatumInfo = (id: string | number): DatumInfo => {
    const root = {
      taskId: '0',
      children: planStore.plan.projectTaskList,
    } as Datum
    return _findDatumInfoById(root, `${id}`)
  }
  const findDatum = (id: string | number): Datum | undefined => findDatumInfo(id).item
  const getDatumDisplayIndexById = (id: string) => findDatumInfo(id).indexPath?.map(i => i + 1).join('.')

  const updateTask = (taskId: string, datum?: Datum) => {
    if (datum) {
      const task = gantt.getTask(taskId)
      task.start_date = DateUilts.toGantt(datum.startDate).date()
      task.end_date = DateUilts.toGantt(datum.endDate).end().date()
    }
    gantt.refreshTask(taskId)
  }

  const addTask = async (parentTaskId: string, datum?: Datum) => {
    const parent = findDatum(parentTaskId)
    if (!parent) {
      return
    }

    datum ??= {
      taskId: `${gantt.uid()}`,
      taskType: 1,
      taskSource: 1,
      taskName: '<未命名>',
      stageId: optionsStore.stageOptions[0]?.value,
      status: 0,
      priority: 2,
      startDate: DateUilts.toDatum().string(),
      endDate: DateUilts.toDatum().end().string(),
      parentId: parentTaskId,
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
    const task = toGanttTask(datum)
    gantt.addTask(task)
    gantt.selectTask(task.id)
    gantt.showTask(task.id)
  }

  const addChildTask = (parentTaskId: string) => {
    return addTask(parentTaskId)
  }

  const addSiblingTask = (taskId: string) => {
    return addTask(findDatumInfo(taskId)?.parent?.taskId ?? '0')
  }

  const removeTask = async (taskId: string) => {
    const { parent, item, index } = findDatumInfo(taskId)
    if (parent && item) {
      parent.children?.splice(index, 1)
      gantt.deleteTask(item.taskId)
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
      gantt.moveTask(sourceTaskId, tItem.children.length - 1, tItem.taskId)
    } else if (tParent) {
      const i = position === 'head' ? tIndex : tIndex + 1
      tParent.children!.splice(i, 0, sItem)
      gantt.moveTask(sourceTaskId, i, tParent.taskId)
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
    const { parent, item, index } = findDatumInfo(taskId)
    if (!item || !parent || parent!.taskId === '0') {
      return
    }
    const nextItems = parent.children!.splice(index + 1, parent.children!.length - index - 1)
    gantt.batchUpdate(() => {
      nextItems.forEach((i) => {
        item.children ??= []
        item.children.push(i)
        gantt.moveTask(i.taskId, item.children.length - 1, item.taskId)
      })
    })
    await moveTaskTo(taskId, parent!.taskId, 'tail')
  }

  return {
    edit,
    findDatum,
    findDatumInfo,
    getDatumDisplayIndexById,
    updateTask,
    addChildTask,
    addSiblingTask,
    removeTask,
    moveTaskTo,
    moveTask,
    indentTask,
    outdentTask,
  }
})
