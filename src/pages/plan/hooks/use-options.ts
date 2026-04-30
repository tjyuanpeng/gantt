import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useOptionsStore = defineStore('planOptions', () => {
  const taskTypeOptions = ref([{ label: '阶段', value: 0 }, { label: '任务', value: 1 }])
  const statusOptions = ref([{ label: '未开始', value: 0 }, { label: '进行中', value: 1 }, { label: '已完成', value: 2 }])
  const priorityOptions = ref([{ label: '最高', value: 0 }, { label: '较高', value: 1 }, { label: '普通', value: 2 }, { label: '较低', value: 3 }, { label: '最低', value: 4 }])

  const stageOptions = ref<any[]>([
    {
      value: 6,
      label: '研究讨论',
    },
    {
      value: 7,
      label: '需求调研',
    },
    {
      value: 10,
      label: '架构设计',
    },
    {
      value: 13,
      label: '产品设计',
    },
    {
      value: 14,
      label: 'UI设计',
    },
    {
      value: 15,
      label: '研发',
    },
    {
      value: 16,
      label: '测试',
    },
    {
      value: 26,
      label: '发布上线',
    },
    {
      value: 27,
      label: '验收',
    },
    {
      value: 18,
      label: '其他',
    },
  ])

  const memberOptions = ref<any[]>([
    {
      value: 1,
      label: '张三',
    },
    {
      value: 2,
      label: '李四',
    },
    {
      value: 3,
      label: '王五',
    },
    {
      value: 4,
      label: '赵六',
    },
  ])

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
