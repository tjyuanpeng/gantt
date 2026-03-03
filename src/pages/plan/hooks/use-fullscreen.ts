import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useFullscreenStore = defineStore('planFullscreen', () => {
  const isFullscreen = ref(false)
  const wrapperRef = ref<HTMLElement>()
  const appendTo = ref<HTMLElement>(document.body)
  const init = (wrapper: HTMLElement) => {
    wrapperRef.value = wrapper
  }
  const toggleFullscreen = () => {
    if (isFullscreen.value) {
      document.exitFullscreen()
      appendTo.value = document.body
    } else {
      wrapperRef.value?.requestFullscreen()
      appendTo.value = wrapperRef.value!
    }
    isFullscreen.value = !isFullscreen.value
  }
  return {
    isFullscreen,
    appendTo,
    init,
    toggleFullscreen,
  }
})
