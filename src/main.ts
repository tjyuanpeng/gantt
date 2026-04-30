import { createPromisePortal, detectPromisePortalInstance } from 'promise-portal'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'

const app = createApp(App)
app.use(router)
app.use(store)
app.use(createPromisePortal())
app.mount('#app')

if (import.meta.env.DEV) {
  detectPromisePortalInstance({
    text: '检测到未释放的PromisePortal实例',
  })
}
