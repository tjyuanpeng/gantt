<script setup lang="ts">
import type { Measurable } from '@falconix/fep'
import type { Ref } from 'vue'
import { usePortalContext } from 'promise-portal'
import { onMounted, ref, watch } from 'vue'
import DateUtils from '../../gantt-common/utils/date'
import { useDataStore } from '../hooks/use-data'
import { useFullscreenStore } from '../hooks/use-fullscreen'
import { useOptionsStore } from '../hooks/use-options'

export interface Input {
  visible: Ref<boolean>
  trigger: Measurable
  taskId: string
}
const props = defineProps<Input>()
const { resolve } = usePortalContext<void>()
const dataStore = useDataStore()
const optionsStore = useOptionsStore()
const fullscreenStore = useFullscreenStore()
const value = ref(false)
watch(() => props.visible.value, (v) => {
  if (v) {
    setTimeout(() => value.value = true, 500)
  } else {
    value.value = false
    resolve()
  }
}, { immediate: true })
const datum = ref()
onMounted(() => {
  const found = dataStore.findDatum(props.taskId)
  found && (datum.value = found)
})
</script>

<template>
  <el-tooltip
    v-model:visible="value"
    effect="light"
    virtual-triggering
    placement="bottom-start"
    :virtual-ref="trigger"
    :append-to="fullscreenStore.appendTo"
    :popper-style="{ 'padding': 0, 'border-radius': 'unset' }"
    :popper-options="{ modifiers: [
      { name: 'offset', options: { offset: [20, 20] } },
      { name: 'preventOverflow', options: { padding: 200 } },
    ],
    }"
  >
    <template #content>
      <el-descriptions :column="2" :border="true" class="desc">
        <el-descriptions-item label="名称" :span="2" label-align="right">
          {{ datum?.taskName ?? '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="负责人" label-align="right">
          {{ optionsStore.getMemberNamesByDatum(datum) ?? '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态" label-align="right">
          {{ optionsStore.statusOptions.find((i: any) => i.value === datum?.status)?.label ?? '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="开始时间" label-align="right">
          {{ DateUtils.displayDatumDate(datum?.startDate) ?? '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="结束时间" label-align="right">
          {{ DateUtils.displayDatumDate(datum?.endDate) ?? '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="任务类型" label-align="right">
          {{ optionsStore.stageOptions.find((i: any) => i.value === datum?.stageId)?.label ?? '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="优先级" label-align="right">
          {{ optionsStore.priorityOptions.find((i: any) => i.value === datum?.priority)?.label ?? '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" label-align="right">
          {{ datum?.remark ?? '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </template>
  </el-tooltip>
</template>

<style lang="scss" scoped>
.desc {
  :deep(.el-descriptions__content) {
    min-width: 100px;
    max-width: 300px;
  }
}
</style>
