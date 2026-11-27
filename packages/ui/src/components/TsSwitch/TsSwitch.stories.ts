import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsSwitch from './TsSwitch.vue'

const meta = {
  title: 'Components/TsSwitch',
  component: TsSwitch,
  tags: ['autodocs'],
  args: { label: 'Email notifications' },
} satisfies Meta<typeof TsSwitch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const On: Story = { args: { modelValue: true } }
export const WithHint: Story = { args: { hint: 'Get a digest every Monday.' } }
export const Disabled: Story = { args: { disabled: true } }
export const DisabledOn: Story = { args: { disabled: true, modelValue: true } }

export const Dark: Story = {
  args: { modelValue: true },
  decorators: [() => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' })],
}

export const ToggleInteraction: Story = {
  render: (args) => ({
    components: { TsSwitch },
    setup() {
      const on = ref(false)
      return { args, on }
    },
    template: '<TsSwitch v-bind="args" v-model="on" />',
  }),
  play: async ({ canvasElement }) => {
    const sw = within(canvasElement).getByRole('switch', { name: 'Email notifications' })
    await expect(sw).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(sw)
    await expect(sw).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{Enter}')
    await expect(sw).toHaveAttribute('aria-checked', 'false')
    await userEvent.keyboard(' ')
    await expect(sw).toHaveAttribute('aria-checked', 'true')
  },
}
