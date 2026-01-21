import type { Link, NewTask } from 'dhtmlx-gantt'
import { useAjax } from '@falconix/use-ajax'
import dayjs from 'dayjs'
import { defineStore } from 'pinia'
import { useGantt } from './use-gantt'

const today = dayjs().startOf('day').toDate()
const todayEnd = dayjs().endOf('day').toDate()
const convertToTask = (i: any): NewTask => ({
  id: i.taskId,
  text: i.taskName,
  start_date: i.start_date ? dayjs(i.start_date, 'YYYY-MM-DD HH:mm:ss').format('YYYY-MM-DD') : today,
  end_date: i.end_date ? dayjs(i.end_date, 'YYYY-MM-DD HH:mm:ss').format('YYYY-MM-DD') : todayEnd,
  parent: i.parentId,
})
const convert = (data: any[]): NewTask[] => {
  const list: NewTask[] = []
  for (const i of data) {
    list.push(convertToTask(i))
    if (i.children) {
      list.push(...convert(i.children))
    }
  }
  return list
}

const _findDataItemById = (list: any[], id: string): any => {
  for (const item of list) {
    if (item.taskId === id) {
      return item
    }
    if (item.children) {
      const found = _findDataItemById(item.children, id)
      if (found) {
        return found
      }
    }
  }
}

export const useGanttDataStore = defineStore('ganttData', () => {
  const projectId = ref()
  const planId = ref()
  const data = ref<any[]>([])
  const tasks = ref<NewTask[]>([])
  const links = ref<Link[]>([])

  const { gantt, openAllTasks } = useGantt()
  const setData = (input: any[], inputLinks: any[]) => {
    data.value = input
    links.value = inputLinks
    const list = convert(input)
    tasks.value = list

    gantt.parse({
      tasks: tasks.value,
      links: links.value,
    })
    openAllTasks()
  }

  const getPlanDetail = async () => {
    const { result } = await useAjax.post({
      url: `https://test.yingmai.net:9003/api/ym-project/projectPlan/listDetail`,
      data: {
        projectId: projectId.value,
        planId: planId.value,
      },
    })
    setData(result.projectTaskList, [])
  }
  watch(planId, getPlanDetail)

  return {
    projectId,
    planId,
    data,
    tasks,
    links,
    setData,
    findDataItemById: (id: string) => _findDataItemById(data.value, id),
  }
})
