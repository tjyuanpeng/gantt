import { useAjax } from '@falconix/use-ajax'
import dayjs from 'dayjs'
import { defineStore } from 'pinia'

export const useStageStore = defineStore('stage', () => {
  const loading = ref(false)
  const projectId = ref()
  const stage = ref<any>([])

  const functionCodes = ref<any[]>([])
  const getProjectDetail = async () => {
    functionCodes.value = []

    const { result } = await useAjax({
      url: `/ym-project/project/viewProject`,
      params: {
        projectId: projectId.value,
      },
    })
    functionCodes.value = result.functionCodes ?? []
  }
  watch(projectId, getProjectDetail)

  const getStage = async () => {
    if (!projectId.value) {
      return
    }
    stage.value = []
    try {
      loading.value = true
      const { result } = await useAjax.post({
        url: '/ym-project/projectTask/list',
        data: {
          projectId: projectId.value,
        },
      })
      stage.value = result
    } finally {
      loading.value = false
    }
  }
  watch(projectId, getStage)

  const addTask = async (task: any) => {
    try {
      loading.value = true
      await useAjax.post({
        url: '/ym-project/projectTask/add',
        data: task,
      })
      ElMessage.success('操作成功')
    } finally {
      loading.value = false
    }
  }

  const saveTask = async (task: any) => {
    try {
      loading.value = true
      await useAjax.post({
        url: '/ym-project/projectTask/update',
        data: task,
      })
      ElMessage.success('操作成功')
      !stage.value && await getStage()
    } finally {
      loading.value = false
    }
  }

  const deleteTask = async (taskId: string) => {
    try {
      loading.value = true
      await useAjax.post({
        url: '/ym-project/projectTask/delete',
        data: {
          projectId: projectId.value,
          taskId,
        },
      })
      ElMessage.success('操作成功')
      !stage.value && await getStage()
    } finally {
      loading.value = false
    }
  }

  const moveTask = async (task: any) => {
    try {
      loading.value = true
      await useAjax.post({
        url: '/ym-project/projectTask/move',
        data: task,
      })
      ElMessage.success('操作成功')
      !stage.value && await getStage()
    } finally {
      loading.value = false
    }
  }

  const exportStage = async () => {
    try {
      loading.value = true
      const { data } = await useAjax.post({
        url: `/ym-project/projectTask/exportProjectTask`,
        responseType: 'blob',
        noErrorThrown: true,
        data: {
          projectId: projectId.value,
        },
      })
      const link = document.createElement('a')
      link.download = `阶段导出-${dayjs().format('YYYYMMDDHHmmss')}.xlsx`
      link.href = URL.createObjectURL(data)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } finally {
      loading.value = false
    }
  }

  const canEdit = computed(() => {
    return functionCodes.value.includes('project_details_stage_admin')
  })
  const canExport = computed(() => {
    return functionCodes.value.includes('export_project_details_stage')
  })

  return {
    loading,
    projectId,
    functionCodes,
    stage,
    getStage,
    exportStage,
    addTask,
    saveTask,
    deleteTask,
    moveTask,
    canEdit,
    canExport,
  }
})
