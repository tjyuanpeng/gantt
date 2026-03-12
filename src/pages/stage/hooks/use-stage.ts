import { useAjax } from '@falconix/use-ajax'
import dayjs from 'dayjs'
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { proxyDataTree } from '../utils/proxy'

export const useStageStore = defineStore('stage', () => {
  const loading = ref(false)
  const projectId = ref()
  const projectName = ref()
  const functionCodes = ref<any[]>([])
  const stage = ref<any>([])

  const clear = () => {
    projectId.value = undefined
    projectName.value = undefined
    functionCodes.value = []
    stage.value = []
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

  const getStage = async () => {
    stage.value = []
    if (!projectId.value) {
      return
    }
    try {
      loading.value = true
      const { result } = await useAjax.post({
        url: '/ym-project/projectTask/list',
        data: {
          projectId: projectId.value,
        },
      })
      stage.value = proxyDataTree(result)
    } finally {
      loading.value = false
    }
  }
  watch(projectId, getStage)

  const saveTask = async (task: any) => {
    if (task.taskName.trim() === '') {
      ElMessage.error({ message: '请输入名称' })
      getStage()
      return
    }
    try {
      loading.value = true
      await useAjax.post({
        url: '/ym-project/projectTask/update',
        data: {
          projectId: projectId.value,
          ...task,
          directors: task.directors ?? [],
        },
      })
      ElMessage.success('操作成功')
    } finally {
      loading.value = false
    }
  }

  const removeTask = async (taskId: string) => {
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
    } finally {
      loading.value = false
    }
  }

  const addTask = async (task: any, preNodeId: string) => {
    try {
      loading.value = true
      await useAjax.post({
        url: '/ym-project/projectTask/add',
        data: {
          projectId: projectId.value,
          ...task,
          preNodeId,
        },
      })
      ElMessage.success('操作成功')
    } finally {
      loading.value = false
    }
  }

  const moveTask = async (task: any, preNodeId: string) => {
    try {
      loading.value = true
      await useAjax.post({
        url: '/ym-project/projectTask/move',
        data: {
          projectId: projectId.value,
          ...task,
          preNodeId,
        },
      })
      ElMessage.success('操作成功')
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
      link.download = `阶段导出-${projectName.value}-${dayjs().format('YYYYMMDDHHmmss')}.xlsx`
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
    removeTask,
    moveTask,
    clear,
    canEdit,
    canExport,
  }
})
