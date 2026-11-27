import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsTabs from './TsTabs.vue'

const tabs = [
  { value: 'overview', label: 'Overview' },
  { value: 'activity', label: 'Activity' },
  { value: 'settings', label: 'Settings' },
]

const meta = {
  title: 'Components/TsTabs',
  component: TsTabs,
  tags: ['autodocs'],
  args: { tabs, label: 'Project sections' },
  render: (args) => ({
    components: { TsTabs },
    setup() {
      const value = ref(args.modelValue)
      return { args, value }
    },
    template: `
      <TsTabs v-bind="args" v-model="value">
        <template #panel-overview><p>A summary of the project.</p></template>
        <template #panel-activity><p>Recent changes by your team.</p></template>
        <template #panel-settings><p>Configure the project.</p></template>
      </TsTabs>`,
  }),
} satisfies Meta<typeof TsTabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SecondSelected: Story = { args: { modelValue: 'activity' } }

export const WithDisabledTab: Story = {
  args: { tabs: [tabs[0]!, { value: 'activity', label: 'Activity', disabled: true }, tabs[2]!] },
}

export const Dark: Story = {
  decorators: [() => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' })],
}

export const KeyboardNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const first = canvas.getByRole('tab', { name: 'Overview' })
    first.focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Activity' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(canvas.getByRole('tab', { name: 'Activity' })).toHaveFocus()
    await userEvent.keyboard('{End}')
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveFocus()
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('A summary of the project.')
  },
}
