import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUilts from './date-utils'
import { usePlanStore } from './use-plan'

interface Datum {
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
  children?: Datum[]
}

interface DatumInfo {
  item: Datum
  parent: Datum
  indexPath: number[]
}

interface GanttTask {
  id: string
  start_date: Date
  end_date: Date
  parent?: string
  open?: boolean
}

const _convertToTask = (i: any): GanttTask => ({
  id: i.taskId,
  start_date: DateUilts.toGantt(i.startDate).date(),
  end_date: DateUilts.toGantt(i.endDate).end().date(),
  parent: i.parentId,
  open: true,
})
const convert = (data: any[]): GanttTask[] => {
  const list: GanttTask[] = []
  for (const i of data) {
    delete i.businessTypeList
    list.push(_convertToTask(i))
    if (i.children) {
      list.push(...convert(i.children))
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
  const data = ref<any[]>([])
  const tasks = ref<GanttTask[]>([])
  const links = ref<any[]>([])

  const setData = (input: any[], inputLinks: any[]) => {
    data.value = input
    tasks.value = convert(input)
    links.value = inputLinks
    gantt.parse({
      tasks: tasks.value,
      links: links.value,
    })
  }
  watch(() => planStore.plan, () => {
    setData(planStore.plan.projectTaskList, [])
  })

  const findDatumInfoById = (id: string | number): DatumInfo | undefined => {
    const root = {
      taskId: '0',
      children: data.value,
    } as Datum
    return _findDatumInfoById(root, `${id}`)
  }
  const findDatumById = (id: string | number): Datum | undefined => findDatumInfoById(id)?.item
  const getDatumDisplayIndexById = (id: string) => findDatumInfoById(id)?.indexPath.map(i => i + 1).join('.')

  const addTask = async (parentTaskId?: string, datum?: any) => {
    datum ??= {
      taskId: `${gantt.uid()}`,
      taskType: 1,
      taskName: '<新建任务>',
      status: 0,
      priority: 2,
      startDate: DateUilts.toDatum().string(),
      endDate: DateUilts.toDatum().end().string(),
      taskSource: 1,
    }
    datum.parentId = parentTaskId ?? '0'
    if (parentTaskId) {
      const found = findDatumById(parentTaskId)
      if (!found) {
        throw new Error(`parent task not found: ${parentTaskId}`)
      }
      found.children ??= []
      found.children.push(datum)
    } else {
      data.value.push(datum)
    }

    const task = _convertToTask(datum)
    gantt.addTask(task)
    setTimeout(() => {
      gantt.selectTask(task.id)
      gantt.showTask(task.id)
    })
  }

  const addChildTask = async (parentTaskId: string, datum?: any) => {
    return addTask(parentTaskId, datum)
  }

  const addSiblingTask = async (taskId: string, datum?: any) => {
    return addTask(findDatumInfoById(taskId)?.parent?.taskId, datum)
  }

  const updateTask = (taskId: string, datum?: any) => {
    if (datum) {
      const task = gantt.getTask(taskId)
      task.start_date = DateUilts.toGantt(datum.startDate).date()
      task.end_date = DateUilts.toGantt(datum.endDate).end().date()
    }
    gantt.refreshTask(taskId)
  }

  const removeTask = (taskId: string) => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    parent.children && parent.children.splice(parent.children.indexOf(item), 1)
    setTimeout(() => gantt.deleteTask(item.taskId))
  }

  const moveTaskUp = (taskId: string) => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    const index = parent.children?.indexOf(item) ?? -1
    if (index > -1) {
      const e = parent.children!.splice(index, 1)[0]
      parent.children!.splice(index - 1, 0, e!)
    }
  }

  const moveTaskDown = (taskId: string) => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    const index = parent.children?.indexOf(item) ?? -1
    if (index > -1) {
      const e = parent.children!.splice(index, 1)[0]
      parent.children!.splice(index + 1, 0, e!)
    }
  }

  const moveTaskToTop = (taskId: string) => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    const index = parent.children?.indexOf(item) ?? -1
    if (index > -1) {
      const e = parent.children!.splice(index, 1)[0]
      parent.children!.unshift(e!)
    }
  }

  const moveTaskToBottom = (taskId: string) => {
    const found = findDatumInfoById(taskId)
    if (!found) {
      return
    }
    const { parent, item } = found
    const index = parent.children?.indexOf(item) ?? -1
    if (index > -1) {
      const e = parent.children!.splice(index, 1)[0]
      parent.children!.push(e!)
    }
  }

  return {
    data,
    tasks,
    links,
    setData,
    findDatumById,
    findDatumInfoById,
    getDatumDisplayIndexById,
    addChildTask,
    addSiblingTask,
    updateTask,
    removeTask,
    moveTaskUp,
    moveTaskDown,
    moveTaskToTop,
    moveTaskToBottom,
  }
})
