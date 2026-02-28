<script setup lang="ts">
import { zhCn } from '@falconix/fep/es/locale/index'
import { ContextProvider } from 'promise-portal'
</script>

<template>
  <el-config-provider :locale="zhCn">
    <ContextProvider>
      <router-view />
    </ContextProvider>
  </el-config-provider>
</template>

<style lang="scss">
html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
  font-size: 14px;
}

#app {
  height: 100%;
}

#app::before,
#app::after {
  content: '';
  display: table;
  height: 0;
}

// html,
// body {
//   overscroll-behavior-x: none;
// }
</style>
