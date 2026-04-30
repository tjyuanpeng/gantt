import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { proxyDataTree } from '../utils/proxy'
import PlanData from './data'

const init = () => {
  if (!sessionStorage.getItem('gantt-plan-detail')) {
    sessionStorage.setItem('gantt-plan-detail', JSON.stringify(PlanData))
  }
}
init()

export const usePlanStore = defineStore('plan', () => {
  const loading = ref(false)
  const projectId = ref()
  const planListOptions = ref<any[]>([])
  const planId = ref()
  const plan = ref<any>({})

  const clear = () => {
    projectId.value = undefined
    planListOptions.value = []
    planId.value = undefined
    plan.value = {}
  }

  const getPlanList = async () => {
    planListOptions.value = []
    planId.value = undefined
    if (!projectId.value) {
      return
    }
    try {
      loading.value = true
      planListOptions.value = [{
        label: 'test-gantt',
        value: 1,
        isHistory: 0,
        isEnableDel: 0,
      }]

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
    plan.value = {}
    try {
      loading.value = true
      const data = JSON.parse(sessionStorage.getItem('gantt-plan-detail') || '{}')
      data.projectTaskList = proxyDataTree(data.projectTaskList || [])
      plan.value = data
    } finally {
      loading.value = false
    }
  }
  watch(planId, getPlan)

  const addPlan = async () => {
    planId.value = undefined
    plan.value = {
      projectTaskList: [],
    }
  }

  const clonePlan = async () => {
    planId.value = undefined
  }

  const savePlan = async () => {
    try {
      loading.value = true
      sessionStorage.setItem('gantt-plan-detail', JSON.stringify(plan.value))
      !planId.value && await getPlanList()
      ElMessage.success({ message: '操作成功', appendTo: (document.fullscreenElement ?? document.body) as HTMLElement })
    } finally {
      loading.value = false
    }
  }

  const deletePlan = async () => {
    try {
      loading.value = true
      planId.value = undefined
      plan.value = {
        projectTaskList: [],
      }
      sessionStorage.setItem('gantt-plan-detail', '{}')
      ElMessage.success({ message: '操作成功', appendTo: (document.fullscreenElement ?? document.body) as HTMLElement })
    } finally {
      loading.value = false
    }
  }

  const exportPlan = async () => {
  }

  const canNew = ref(true)
  const canEdit = ref(true)
  const canDelete = ref(true)
  const canExport = ref(false)
  const canClone = ref(true)
  const canDoNothing = computed(() => !canNew.value && !canEdit.value && !canDelete.value && !canExport.value && !canClone.value)

  return {
    loading,
    projectId,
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
