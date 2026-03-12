import { useAjax } from '@falconix/use-ajax'
import dayjs from 'dayjs'
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { proxyDataTree } from '../utils/proxy'

const walkTree = (nodes: any[]) => {
  (nodes ?? []).forEach((node) => {
    node.taskId?.length === 9 && delete node.taskId
    walkTree(node.children)
  })
  return nodes
}

export const usePlanStore = defineStore('plan', () => {
  const loading = ref(false)
  const projectId = ref()
  const projectName = ref()
  const functionCodes = ref<any[]>([])
  const planListOptions = ref<any[]>([])
  const planId = ref()
  const plan = ref<any>({})

  const clear = () => {
    projectId.value = undefined
    projectName.value = undefined
    functionCodes.value = []
    planListOptions.value = []
    planId.value = undefined
    plan.value = {}
  }

  const getProjectDetail = async () => {
    projectName.value = undefined
    functionCodes.value = []
    if (!projectId.value) {
      return
    }
    const { result } = await useAjax({
      url: `/ym-project/project/viewProject`,
      params: {
        projectId: projectId.value,
      },
    })
    projectName.value = result.projectName
    functionCodes.value = result.functionCodes ?? []
  }
  watch(projectId, getProjectDetail)

  const getPlanList = async () => {
    planListOptions.value = []
    planId.value = undefined
    if (!projectId.value) {
      return
    }
    try {
      loading.value = true
      const { result } = await useAjax.post({
        url: `/ym-project/projectPlan/list`,
        data: {
          projectId: projectId.value,
        },
      })
      planListOptions.value = result.map((i: any) => ({
        label: i.planName,
        value: i.planId,
        isHistory: i.isHistory,
        isEnableDel: i.isEnableDel,
      }))
      if (planListOptions.value[0]) {
        planId.value = planListOptions.value[0].value
      }
    } finally {
      loading.value = false
    }
  }
  watch(projectId, getPlanList)

  const getPlan = async () => {
    plan.value = {}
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
      result.projectTaskList = proxyDataTree(result.projectTaskList)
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

  const clonePlan = async () => {
    planId.value = undefined
    plan.value.planName = undefined
  }

  const savePlan = async () => {
    if (!plan.value.planName) {
      ElMessage.error({ message: '请输入计划名称', appendTo: (document.fullscreenElement ?? document.body) as HTMLElement })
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
          projectTaskList: walkTree(plan.value.projectTaskList),
        },
      })
      !planId.value && await getPlanList()
      ElMessage.success({ message: '操作成功', appendTo: (document.fullscreenElement ?? document.body) as HTMLElement })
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
      ElMessage.success({ message: '操作成功', appendTo: (document.fullscreenElement ?? document.body) as HTMLElement })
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
      link.download = `计划导出-${projectName.value}-${plan.value.planName}-${dayjs().format('YYYYMMDDHHmmss')}.xlsx`
      link.href = URL.createObjectURL(data)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } finally {
      loading.value = false
    }
  }

  const canNew = computed(() => functionCodes.value.includes('project_details_plan_edit'))
  const canEdit = computed(() => {
    const found = planListOptions.value.find((i: any) => i.value === planId.value)
    return planId.value && functionCodes.value.includes('project_details_plan_edit') && found?.isHistory === 0
  })
  const canDelete = computed(() => {
    const found = planListOptions.value.find((i: any) => i.value === planId.value)
    return functionCodes.value.includes('project_details_plan_delete') && found?.isEnableDel === 1
  })
  const canExport = computed(() => functionCodes.value.includes('export_project_details_plan'))
  const canClone = computed(() => canNew.value)
  const canDoNothing = computed(() => !canNew.value && !canEdit.value && !canDelete.value && !canExport.value && !canClone.value)

  return {
    loading,
    projectId,
    functionCodes,
    planListOptions,
    planId,
    plan,
    canNew,
    canEdit,
    canDelete,
    canExport,
    canClone,
    canDoNothing,
    getPlanList,
    getPlan,
    exportPlan,
    addPlan,
    clonePlan,
    savePlan,
    deletePlan,
    clear,
  }
})
