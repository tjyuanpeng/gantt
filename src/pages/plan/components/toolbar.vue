<script setup lang="ts">
import { CloseBold, Delete, DocumentAdd, DocumentCopy, Select, Upload } from '@falconix/icons-vue'
import Edit from '../../gantt-common/icons/edit.vue'
import FullScreen from '../../gantt-common/icons/fullscreen.vue'
import Horizontal from '../../gantt-common/icons/horizontal.vue'
import Redo from '../../gantt-common/icons/redo.vue'
import Undo from '../../gantt-common/icons/undo.vue'
import Vertical from '../../gantt-common/icons/vertical.vue'
import { useDataStore } from '../hooks/use-data'
import { useFullscreenStore } from '../hooks/use-fullscreen'
import { usePlanStore } from '../hooks/use-plan'
import { usePropsStore } from '../hooks/use-props'
import { useSnapshotStore } from '../hooks/use-snapshot'

const propsStore = usePropsStore()
const dataStore = useDataStore()
const planStore = usePlanStore()
const snapshotStore = useSnapshotStore()
const fullscreenStore = useFullscreenStore()

const confirmDeletePlan = async () => {
  await ElMessageBox.confirm('确定要删除当前计划吗？', { title: '确定删除', type: 'warning', appendTo: (document.fullscreenElement ?? document.body) as HTMLElement })
  await planStore.deletePlan()
  await planStore.getPlanList()
}
</script>

<template>
  <div class="toolbar">
    <div class="left" style="width: 180px">
      <!-- <el-select
        v-if="!dataStore.edit"
        v-model="planStore.planId"
        :options="planStore.planListOptions"
        :disabled="!planStore.planListOptions.length"
        placeholder=" "
        style="width: 180px"
        :append-to="fullscreenStore.appendTo"
      />
      <el-input v-else v-model.lazy="planStore.plan.planName" placeholder="请输入计划名称" style="width: 180px" maxlength="30" /> -->
    </div>
    <div class="middle">
      <el-segmented v-bind="propsStore.zoomProps" />
      <el-segmented v-bind="propsStore.layoutProps">
        <template #default="{ item }">
          <el-icon style="font-size: 20px; vertical-align: middle">
            <Horizontal v-if="item.value === 'horizontal'" />
            <Vertical v-if="item.value === 'vertical'" />
          </el-icon>
        </template>
      </el-segmented>
      <el-button class="fs-btn" @click="fullscreenStore.toggleFullscreen">
        <el-icon><FullScreen /></el-icon>&nbsp;全屏模式
      </el-button>
    </div>
    <div class="right">
      <template v-if="!dataStore.edit">
        <el-dropdown
          split-button placement="bottom-end"
          :append-to="fullscreenStore.appendTo"
          :disabled="planStore.canDoNothing" :reference-element-props="{ disabled: !planStore.canEdit }"
          @click="dataStore.edit = !dataStore.edit"
        >
          <el-icon><Edit /></el-icon>&nbsp;编辑当前计划
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item
                :disabled="!planStore.canNew" :icon="DocumentAdd"
                @click="async () => {
                  await planStore.addPlan()
                  dataStore.edit = true
                }"
              >
                添加计划
              </el-dropdown-item>
              <el-dropdown-item
                :disabled="!planStore.canClone" :icon="DocumentCopy"
                @click="async () => {
                  await planStore.clonePlan()
                  dataStore.edit = true
                }"
              >
                克隆当前计划
              </el-dropdown-item>
              <el-dropdown-item divided :icon="Upload" :disabled="!planStore.canExport" @click="planStore.exportPlan">
                导出当前计划
              </el-dropdown-item>
              <el-dropdown-item divided :icon="Delete" :disabled="!planStore.canDelete" @click="confirmDeletePlan">
                删除当前计划
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
      <template v-else>
        <el-button :icon="Undo" :disabled="!snapshotStore.undoStack.length" @click="snapshotStore.undo">
          撤销
        </el-button>
        <el-button :icon="Redo" :disabled="!snapshotStore.redoStack.length" @click="snapshotStore.redo">
          重做
        </el-button>
        <el-button :icon="CloseBold" @click="dataStore.edit = !dataStore.edit">
          退出编辑模式
        </el-button>
        <el-button
          :icon="Select" type="primary"
          @click="async () => {
            await planStore.savePlan()
            dataStore.edit = false
          }"
        >
          保存当前计划
        </el-button>
      </template>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }

  .left {
    display: flex;
    justify-content: start;
    gap: 12px;
  }
  .middle {
    display: flex;
    justify-content: center;
    gap: 12px;
  }
  .right {
    display: flex;
    justify-content: end;
    align-items: center;
    gap: 12px;
  }

  .fs-btn {
    color: var(--el-text-color-primary);
    background-color: var(--el-fill-color-light);
    border-color: var(--el-fill-color-light);

    &:hover {
      color: var(--el-text-color-primary);
      background-color: var(--el-fill-color-dark);
    }

    :fullscreen & {
      color: #fff;
      background-color: var(--el-color-primary);
      border-color: var(--el-color-primary);
    }
  }
}
</style>
