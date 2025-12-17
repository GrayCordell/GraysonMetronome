import { defineStore } from 'pinia'

interface State {
  someState: string
}
// Example store.
export const useBasicStore = defineStore('basicStore', {
  state: (): State => ({
    someState: 'someValue',
  }),
  getters: {
    getSomeState: state => () => state.someState,
  },
  actions: {
    setSomeState(value: string) {
      this.someState = value
    },
  },
})
