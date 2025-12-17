import { createRouter, createWebHistory } from 'vue-router'
import { BASE } from '~/app/environment/environment.config'

// Router is not typed because BASE is not known at pre-build time. Likely should be changed for this project.

// noinspection ES6UnusedImports
// conditionally imported via /routes import. Based on vite config /routes
import routes from '/routes' // likely just ./routes.js

// eslint-disable-next-line new-cap
export const router = new createRouter({
  history: createWebHistory(),
  base: `/${BASE}/`,
  routes,
})
export const getRouteParams = () => router.currentRoute?.params


// Vue Router navigation guards
router.beforeEach((to, from, next) => {
  // If the destination route does not have any query parameters
  // and the current route does, carry them over to the next route
  if (Object.keys(to.query).length === 0 && Object.keys(from.query).length > 0) {
    next({ name: to.name, query: from.query })
  }
  else {
    // Otherwise, just proceed as normal
    next()
  }
})

router.beforeEach((_to, _from, next) => {
  // Add any custom logic here to determine if navigation should be allowed

  return next() // accept
})


export default router
