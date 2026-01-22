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
  start_date: i.startDate ? dayjs(i.startDate, 'YYYY-MM-DD HH:mm:ss').toDate() : today,
  end_date: i.endDate ? dayjs(i.endDate, 'YYYY-MM-DD HH:mm:ss').toDate() : todayEnd,
  parent: i.parentId,
})
const convert = (data: any[]): NewTask[] => {
  const list: NewTask[] = []
  for (const i of data) {
    delete i.businessTypeList
    list.push(convertToTask(i))
    if (i.children) {
      list.push(...convert(i.children))
    }
  }
  return list
}

const _findDatumById = (list: any[], id: string): any => {
  for (const item of list) {
    if (item.taskId === id) {
      return item
    }
    if (item.children) {
      const found = _findDatumById(item.children, id)
      if (found) {
        return found
      }
    }
  }
}

export const useGanttDataStore = defineStore('ganttData', () => {
  const projectId = ref()
  const planId = ref()
  const plan = ref()
  const data = ref<any[]>([])
  const tasks = ref<NewTask[]>([])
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

  return {
    projectId,
    planId,
    plan,
    data,
    tasks,
    links,
    setData,
    findDatumById: (id: string) => _findDatumById(data.value, id),
  }
})
