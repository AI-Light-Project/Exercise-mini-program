import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import { createUniPersistPlugin } from 'pinia-plugin-uni-persist-next'
import App from './App.vue'

export function createApp() {
  const app = createSSRApp(App)
  const pinia = createPinia()

  pinia.use(
    createUniPersistPlugin({
      keyPrefix: 'gofit_'
    })
  )

  app.use(pinia)
  return { app }
}
