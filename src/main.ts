import { setUseAjaxGlobalConfig } from '@falconix/use-ajax'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'

setUseAjaxGlobalConfig({
  baseURL: `https://test.yingmai.net:9003/api/`,
  gotoLogin: () => {
    console.log('# gotoLogin')
  },
})

const app = createApp(App)
app.use(router)
app.use(store)
app.mount('#app')
