import { useAjax } from '@falconix/use-ajax'
import dayjs from 'dayjs'
import { defineStore } from 'pinia'

export const usePlanStore = defineStore('ganttPlan', () => {
  const loading = ref(false)
  const projectId = ref()
  const planId = ref()
  const plan = ref<any>({})

  const planListOptions = ref<any[]>([])
  const getPlanList = async () => {
    try {
      loading.value = true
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
    } finally {
      loading.value = false
    }
  }
  watch(projectId, getPlanList)

  const getPlan = async () => {
    if (!planId.value || !projectId.value) {
      return
    }
    try {
      loading.value = true
      const { result } = await useAjax.post({
        url: `/ym-project/projectPlan/listDetail`,
        data: {
          projectId: projectId.value,
          planId: planId.value,
        },
      })
      plan.value = result
    } finally {
      loading.value = false
    }
  }
  watch(planId, getPlan)

  const addPlan = async () => {
    planId.value = undefined
    try {
      loading.value = true
      const { result } = await useAjax.post({
        url: '/ym-project/projectTask/list',
        data: {
          projectId: projectId.value,
        },
      })
      plan.value = {
        planName: undefined,
        projectTaskList: result,
      }
    } finally {
      loading.value = false
    }
  }

  const savePlan = async () => {
    if (!plan.value.planName) {
      ElMessage.error('请输入计划名称')
      throw new Error('请输入计划名称')
    }
    try {
      loading.value = true
      await useAjax.post({
        url: planId.value ? '/ym-project/projectPlan/update' : '/ym-project/projectPlan/add',
        data: {
          projectId: projectId.value,
          planId: planId.value,
          planName: plan.value.planName,
          projectTaskList: plan.value.projectTaskList,
        },
      })
      ElMessage.success('操作成功')
      !planId.value && await getPlanList()
    } finally {
      loading.value = false
    }
  }

  const deletePlan = async () => {
    try {
      loading.value = true
      await useAjax.post({
        url: '/ym-project/projectPlan/delete',
        data: {
          projectId: projectId.value,
          planId: plan.value.planId,
        },
      })
      ElMessage.success('操作成功')
    } finally {
      loading.value = false
    }
  }

  const exportPlan = async () => {
    try {
      loading.value = true
      const { data } = await useAjax.post({
        url: `/ym-project/projectPlan/exportProjectPlan`,
        responseType: 'blob',
        noErrorThrown: true,
        data: {
          projectId: projectId.value,
          planId: planId.value,
        },
      })
      const link = document.createElement('a')
      link.download = `计划导出-${plan.value.planName}-${dayjs().format('YYYYMMDDHHmmss')}.xlsx`
      link.href = URL.createObjectURL(data)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    projectId,
    planListOptions,
    planId,
    plan,
    getPlanList,
    getPlan,
    exportPlan,
    addPlan,
    savePlan,
    deletePlan,
  }
})
