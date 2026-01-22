import type { Link } from 'dhtmlx-gantt'
import { useAjax } from '@falconix/use-ajax'
import dayjs from 'dayjs'
import { defineStore } from 'pinia'
import { useGantt } from './use-gantt'
import { useTable } from './use-table'

interface Task {
  id: string
  start_date: Date
  end_date: Date
  parent: string
}

const _convertToTask = (i: any): Task => ({
  id: i.taskId,
  start_date: i.startDate ? dayjs(i.startDate, 'YYYY-MM-DD HH:mm:ss').toDate() : dayjs().startOf('day').toDate(),
  end_date: i.endDate ? dayjs(i.endDate, 'YYYY-MM-DD HH:mm:ss').toDate() : dayjs().endOf('day').toDate(),
  parent: i.parentId,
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

const _getIds = (item: any): string[] => {
  const ids = [item.taskId]
  if (item.children && item.children.length) {
    for (const i of item.children) {
      ids.push(..._getIds(i))
    }
  }
  return ids
}

export const useGanttDataStore = defineStore('ganttData', () => {
  const { tableRef } = useTable()
  const projectId = ref()
  const planId = ref()
  const plan = ref()
  const data = ref<any[]>([])
  const tasks = ref<Task[]>([])
  const links = ref<Link[]>([])

  const { gantt, openAllTasks } = useGantt()
  const setData = (input: any[], inputLinks: any[]) => {
    data.value = input
    tasks.value = convert(input)
    links.value = inputLinks

    gantt.parse({
      tasks: tasks.value,
      links: links.value,
    })
    openAllTasks()
  }

  const getPlanDetail = async () => {
    const { result } = await useAjax.post({
      url: `/ym-project/projectPlan/listDetail`,
      data: {
        projectId: projectId.value,
        planId: planId.value,
      },
    })
    plan.value = result
  }
  watch(planId, async () => {
    await getPlanDetail()
    setData(plan.value.projectTaskList, [])
  })

  const addTask = (parent?: any) => {
    const datum = {
      taskId: `${gantt.uid()}`,
      startDate: dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss'),
      endDate: dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss'),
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
    setTimeout(() => gantt.showTask(task.id))
  }

  const updateTask = (row: any, sync: boolean = false) => {
    gantt.refreshTask(row.taskId)
    if (!sync) {
      return
    }
    const task = gantt.getTask(row.taskId)
    task.start_date = dayjs(row.startDate, 'YYYY-MM-DD HH:mm:ss').startOf('day').toDate()
    task.end_date = dayjs(row.endDate, 'YYYY-MM-DD HH:mm:ss').endOf('day').toDate()
    gantt.refreshTask(row.taskId)
  }

  const removeTask = (id: string) => {
    const found = _findDatumById(data.value, id)
    if (!found) {
      return
    }
    const { parent, item } = found
    parent.splice(parent.indexOf(item), 1)
    const ids = _getIds(item)
    setTimeout(() => {
      ids.reverse().forEach((i) => {
        gantt.deleteTask(i)
      })
    })
  }

  return {
    projectId,
    planId,
    plan,
    data,
    tasks,
    links,
    setData,
    findDatumById: (id: string) => _findDatumById(data.value, id)?.item,
    addTask,
    updateTask,
    removeTask,
  }
})
