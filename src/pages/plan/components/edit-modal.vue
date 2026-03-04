<script setup lang="ts">
import type { FormInstance } from '@falconix/fep'
import { usePortalContext } from 'promise-portal'
import { reactive, ref, toRaw } from 'vue'
import DateUtils from '../../gantt-common/utils/date'
import { useDataStore } from '../hooks/use-data'
import { useOptionsStore } from '../hooks/use-options'

export interface Input {
  type: 'add' | 'update'
  row?: any
}
export interface Output {
  confirm: boolean
  payload?: any
}
const props = defineProps<Input>()
const dataStore = useDataStore()
const optionsStore = useOptionsStore()
const { resolve, show, el } = usePortalContext<Output>()

const formRef = ref<FormInstance>()
const form = reactive<any>({
  taskType: 1,
  taskName: undefined,
  stageId: undefined,
  status: undefined,
  priority: undefined,
  directors: undefined,
  startDate: undefined,
  endDate: undefined,
  remark: undefined,
  taskSource: 1,
})
Object.assign(form, props.row)
const rules = reactive<any>({
  taskType: [
    { required: true, message: '请选择类型', trigger: 'change' },
    {
      validator(_rule: any, value: any, callback: any) {
        const hasStage = (nodes?: any[]): boolean => (nodes ?? []).some(node => node.taskType === 0 || hasStage(node.children))
        const { parent, item } = dataStore.findDatumInfo(form.taskId)
        if (parent && parent.taskId !== '0' && item) {
          if ((value === 0 && parent.taskType === 1) || (value === 1 && hasStage(item.children))) {
            return callback(new Error('任务节点下不能存在阶段节点'))
          }
        }
        callback()
      },
    },
  ],
  taskName: [{ required: true, message: '请输入名称', trigger: 'change' }],
  stageId: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
})
const submit = async () => {
  const valid = await new Promise(resolve => formRef.value?.validate(valid => resolve(valid)))
  valid && resolve({ confirm: true, payload: toRaw(form) })
}
</script>

<template>
  <el-dialog v-model="show" :title="type === 'add' ? '添加节点' : '编辑节点'" width="740" @close="() => resolve({ confirm: false })">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="140">
      <el-form-item label="类型" prop="taskType">
        <el-segmented v-model="form.taskType" :options="optionsStore.taskTypeOptions" :disabled="form.taskSource !== 1" />
      </el-form-item>
      <el-form-item label="名称" prop="taskName">
        <el-input v-model="form.taskName" placeholder="请输入名称" maxlength="30" :disabled="form.taskSource !== 1" />
      </el-form-item>
      <el-form-item label="负责人" prop="directors">
        <el-select :model-value="form.directors?.map((i: any) => i.userId)" :options="optionsStore.memberOptions" multiple filterable placeholder="请选择负责人" :append-to="el" @update:model-value="(vs: string[]) => form.directors = vs?.map((v: string) => ({ userId: v }))" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="form.status" :options="optionsStore.statusOptions" placeholder="请选择状态" :append-to="el" />
      </el-form-item>
      <el-form-item label="开始时间" prop="startDate">
        <el-date-picker v-model="form.startDate" type="date" :clearable="false" :editable="false" :disabled-date="(d: Date) => DateUtils.isAfter(d, form.endDate)" :append-to="el" :value-format="DateUtils.datumDateFormat" placeholder="请选择开始时间" style="width: 100%;" />
      </el-form-item>
      <el-form-item label="结束时间" prop="endDate">
        <el-date-picker v-model="form.endDate" type="date" :clearable="false" :editable="false" :disabled-date="(d: Date) => DateUtils.isBefore(d, form.startDate)" :append-to="el" :value-format="DateUtils.datumDateFormat" placeholder="请选择结束时间" style="width: 100%;" />
      </el-form-item>
      <el-form-item label="任务类型" prop="stageId">
        <el-select v-model="form.stageId" placeholder="请选择任务类型" :options="optionsStore.stageOptions" :append-to="el" />
      </el-form-item>
      <el-form-item label="优先级" prop="priority">
        <el-select v-model="form.priority" :options="optionsStore.priorityOptions" placeholder="请选择优先级" :append-to="el" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="form.remark" placeholder="请输入备注" maxlength="50" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="() => resolve({ confirm: false })">
        取消
      </el-button>
      <el-button type="primary" @click="submit">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>
