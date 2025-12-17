/**
 * Description: Main entry point for the application.
 * Notes: Initialises the Vue app, and loads the main App component.
 * Checkout vite.config.js for the current setup. (vite is the bundler used, may add special behaviors, specified in vite.config.js)
 */
import App from './app/App.vue'
import { createApp } from 'vue'
import { piniaStores } from './store'
import router from './router/index.js'

// Global styles
import './app/setup/styles/index.pcss'

// Simple alerts/toasts/context menus
// import VueSimpleAlert from 'vue3-simple-alert'
// import '@imengyu/vue3-context-menu/lib/vue3-context-menu.css'

// i18n
import { i18n, i18nSetup } from '~/app/setup/i18n'

/// DomPurifyComponent (safer alternative to v-html) See custom settings.
// import VueDOMPurifyHTML from 'vue-dompurify-html'

// Theming
import { initTheme } from '~/app/setup/styles/theme'

import { createPinia } from 'pinia'
import { actionTrackerPiniaPlugin } from '~/store/watch/actionTrackerPluginPinia'
import { createHead } from '@unhead/vue/client'

// Create the app
const app = createApp(App)
const head = createHead()
const pinia = createPinia()

app.use(router)
  .use(pinia)
  .use(head)
  .use(i18n)
  /*  .use(VueSimpleAlert) */
  /* .use(VueDOMPurifyHTML, {}) */

i18nSetup().then(r => console.log('i18nSetup complete', r))
initTheme()
actionTrackerPiniaPlugin(piniaStores)
app.mount('#app') // Mount the app to the #app div in index.html

