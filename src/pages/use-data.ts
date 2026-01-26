import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUilts from './date-utils'
import { usePlanStore } from './use-plan'

interface Task {
  id: string
  start_date: Date
  end_date: Date
  parent: string
  open?: boolean
}

const _convertToTask = (i: any): Task => ({
  id: i.taskId,
  start_date: DateUilts.toGantt(i.startDate).date(),
  end_date: DateUilts.toGantt(i.endDate).end().date(),
  parent: i.parentId,
  open: true,
})
const convert = (data: any[]): Task[] => {
  const list: Task[] = []
  for (const i of data) {
    delete i.businessTypeList
    list.push(_convertToTask(i))
    if (i.children) {
      list.push(...convert(i.children))
    }
  }
  return list
}

const _findDatumById = (list: any[], id: string): { item: any, parent: any[] } | undefined => {
  for (const item of list) {
    if (item.taskId === id) {
      return {
        item,
        parent: list,
      }
    }
    if (item.children) {
      const found = _findDatumById(item.children, id)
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
  const tasks = ref<Task[]>([])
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

  const addTask = async (parent?: any) => {
    const datum = {
      taskId: `${gantt.uid()}`,
      startDate: DateUilts.toDatum().string(),
      endDate: DateUilts.toDatum().end().string(),
      parentId: parent ? parent.taskId : '0',
      status: 0,
      taskType: 1,
      taskSource: 1,
    }
    if (parent) {
      parent.children ??= []
      parent.children.push(datum)
    } else {
      data.value.push(datum)
    }
    const task = _convertToTask(datum)
    gantt.addTask(task)
    setTimeout(() => {
      gantt.selectTask(task.id)
      gantt.showTask(task.id)
    }, 0)
  }

  const updateTask = (row: any, sync: boolean = false) => {
    gantt.refreshTask(row.taskId)
    if (!sync) {
      return
    }
    const task = gantt.getTask(row.taskId)
    task.start_date = DateUilts.toGantt(row.startDate).date()
    task.end_date = DateUilts.toGantt(row.endDate).end().date()
    gantt.refreshTask(row.taskId)
  }

  const removeTask = (id: string) => {
    const found = _findDatumById(data.value, id)
    if (!found) {
      return
    }
    const { parent, item } = found
    parent.splice(parent.indexOf(item), 1)
    setTimeout(() => {
      gantt.deleteTask(item.taskId)
    })
  }

  return {
    data,
    tasks,
    links,
    setData,
    findDatumById: (id: string | number) => _findDatumById(data.value, String(id))?.item,
    addTask,
    updateTask,
    removeTask,
  }
})
