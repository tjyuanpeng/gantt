import { useAjax } from '@falconix/use-ajax'
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { useStageStore } from './use-stage'

export const useOptionsStore = defineStore('stageOptions', () => {
  const stageStore = useStageStore()
  const taskTypeOptions = ref([{ label: '阶段', value: 0 }, { label: '任务', value: 1 }])
  const statusOptions = ref([{ label: '未开始', value: 0 }, { label: '进行中', value: 1 }, { label: '已完成', value: 2 }])
  const priorityOptions = ref([{ label: '最高', value: 0 }, { label: '较高', value: 1 }, { label: '普通', value: 2 }, { label: '较低', value: 3 }, { label: '最低', value: 4 }])

  const stageOptions = ref<any[]>([])
  watch(() => stageStore.projectId, async () => {
    stageOptions.value = []
    if (!stageStore.projectId) {
      return
    }
    const { result } = await useAjax.post({
      url: `/ym-project/public/listByProjectId`,
      data: {
        projectId: stageStore.projectId,
      },
    })
    stageOptions.value = result.map((i: any) => ({ label: i.stageName, value: i.stageId }))
  })

  const memberOptions = ref<any[]>([])
  watch(() => stageStore.projectId, async () => {
    memberOptions.value = []
    if (!stageStore.projectId) {
      return
    }
    const { result } = await useAjax({
      url: `/ym-project/projectUser/getProjectUserInfo`,
      params: {
        projectId: stageStore.projectId,
      },
    })
    const { managers = [], members = [] } = result
    memberOptions.value = [...managers, ...members].map((i: any) => ({ label: i.nickName, value: i.userId }))
  })
  const walkTree = (nodes: any[], list: any[]) => {
    for (const node of nodes ?? []) {
      for (const d of node.directors ?? []) {
        if (!list.find((i: any) => i.value === d.userId)) {
          list.push({ label: d.userName, value: d.userId, disabled: true })
        }
      }
      if (node.children && node.children.length) {
        walkTree(node.children, list)
      }
    }
  }
  watch([memberOptions, () => stageStore.stage], () => walkTree(stageStore.stage, memberOptions.value))
  const getMemberNamesByDatum = (row: any) => row?.directors?.map((d: any) => memberOptions.value.find((m: any) => m.value === d.userId)?.label).join(', ')

  return {
    taskTypeOptions,
    statusOptions,
    priorityOptions,
    stageOptions,
    memberOptions,
    getMemberNamesByDatum,
  }
})
