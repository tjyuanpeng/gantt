import { useAjax } from '@falconix/use-ajax'
import { useGanttDataStore } from './use-data'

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

  const taskTypeOptions = ref<any[]>([])
  const getTaskTypeOptions = async () => {
    const { result } = await useAjax.post({
      url: `https://test.yingmai.net:9003/api/ym-project/public/listByProjectId`,
      data: {
        projectId: dataStore.projectId,
        planId: dataStore.planId,
      },
    })
    taskTypeOptions.value = result.map((i: any) => ({ label: i.stageName, value: i.stageId }))
  }

  onMounted(() => {
    getTaskTypeOptions()
  })

  return {
    statusOptions,
    priorityOptions,
    taskTypeOptions,
  }
}
