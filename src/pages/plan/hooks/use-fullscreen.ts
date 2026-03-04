import { defineStore } from 'pinia'
import { ref } from 'vue'

declare global {
  interface Window {
    __WUJIE_RAW_WINDOW__: Window
  }
}

export const useFullscreenStore = defineStore('planFullscreen', () => {
  const wrapperRef = ref<HTMLElement>()
  const appendTo = ref<HTMLElement>(document.body)
  const toggleFullscreen = () => document.fullscreenElement ? document.exitFullscreen() : wrapperRef.value?.requestFullscreen()
  const callback = () => {
    if (window.__WUJIE_RAW_WINDOW__) {
      const sb = document.querySelector<HTMLElement>('.sidebar')
      sb && (sb.style.display = document.fullscreenElement ? 'none' : '')
      const tcw = document.querySelector<HTMLElement>('.tab-contents-wrapper')
      tcw && (tcw.style.padding = document.fullscreenElement ? '0' : '')
      const cp = document.querySelector<HTMLElement>('.centered-page')
      cp && (cp.style.margin = document.fullscreenElement ? '0' : '')
      const sn = window.__WUJIE_RAW_WINDOW__.parent.document.querySelector<HTMLElement>('.side-nav')
      sn && (sn.style.display = document.fullscreenElement ? 'none' : '')
    }
    appendTo.value = document.fullscreenElement ? wrapperRef.value! : document.body
  }
  const init = (wrapper: HTMLElement) => {
    wrapperRef.value = wrapper
    document.addEventListener('fullscreenchange', callback)
  }
  const deinit = () => {
    wrapperRef.value = undefined
    document.removeEventListener('fullscreenchange', callback)
  }
  return {
    appendTo,
    init,
    deinit,
    toggleFullscreen,
  }
})
