import { useAjax } from '@falconix/use-ajax'
import { defineStore } from 'pinia'

export const usePlanStore = defineStore('ganttPlan', () => {
  const projectId = ref()
  const planId = ref()
  const plan = ref()

  const planListOptions = ref<any[]>([])
  const getPlanList = async () => {
    const { result } = await useAjax.post({
      url: `/ym-project/projectPlan/list`,
      data: {
        projectId: projectId.value,
      },
    })
    planListOptions.value = result.map((i: any) => ({ label: i.planName, value: i.planId }))
    if (planListOptions.value[0]) {
      planId.value = planListOptions.value[0].value
    }
  }
  watch(projectId, getPlanList)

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
  watch(planId, getPlanDetail)

  return {
    projectId,
    planListOptions,
    planId,
    plan,
  }
})
