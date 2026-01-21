import { useAjax } from '@falconix/use-ajax'
import { useGanttDataStore } from './use-data'

const recurPersonTreeData = (list: any[]) => {
  const result = []
  for (const item of list) {
    const datum: any = {
      label: item.deptName,
      value: item.deptId,
    }
    if (item.children && item.children.length) {
      datum.children = recurPersonTreeData(item.children)
    } else if (item.users) {
      datum.children = item.users.map((i: any) => ({ label: i.nickName, value: i.userId }))
    }
    result.push(datum)
  }
  return result
}

export const useOptions = () => {
  const dataStore = useGanttDataStore()

  const statusOptions = ref([
    { label: '未开始', value: 0 },
    { label: '进行中', value: 1 },
    { label: '已完成', value: 2 },
  ])

  const priorityOptions = ref([
    { label: 'P0', value: 0 },
    { label: 'P1', value: 1 },
    { label: 'P2', value: 2 },
    { label: 'P3', value: 3 },
    { label: 'P4', value: 4 },
  ])

  const planListOptions = ref<any[]>([])
  const resolvePlanListOptions = async () => {
    const { result } = await useAjax.post({
      url: `/ym-project/projectPlan/list`,
      data: {
        projectId: dataStore.projectId,
      },
    })

    planListOptions.value = result.map((i: any) => ({ label: i.planName, value: i.planId }))
    if (planListOptions.value[0]) {
      dataStore.planId = planListOptions.value[0].value
    }
  }
  watch(() => dataStore.projectId, resolvePlanListOptions)

  const taskTypeOptions = ref<any[]>([])
  const resolveTaskTypeOptions = async () => {
    const { result } = await useAjax.post({
      url: `/ym-project/public/listByProjectId`,
      data: {
        projectId: dataStore.projectId,
        planId: dataStore.planId,
      },
    })
    taskTypeOptions.value = result.map((i: any) => ({ label: i.stageName, value: i.stageId }))
  }
  watch(() => dataStore.planId, resolveTaskTypeOptions)

  const personTreeData = ref<any[]>([])
  const resolvePersonTreeData = async () => {
    const { result } = await useAjax({
      url: `/ym-project/public/queryDeptTreeListByProjectId`,
      params: {
        projectId: dataStore.projectId,
      },
    })

    personTreeData.value = recurPersonTreeData(result)
    console.log('# recurPersonTreeData', personTreeData.value)
  }
  watch(() => dataStore.projectId, resolvePersonTreeData)

  return {
    planListOptions,
    statusOptions,
    priorityOptions,
    taskTypeOptions,
    personTreeData,
  }
}
