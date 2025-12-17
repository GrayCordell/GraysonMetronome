import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import MetronomeView from '../src/views/MetronomeView.vue'


describe('baseView1.vue', () => {
  it('renders the welcome message', () => {
    const wrapper = mount(MetronomeView)
    // Check that the title "Welcome to the App!" is rendered
    expect(wrapper.text()).toContain('Welcome to the App!')
  })
})
