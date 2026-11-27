import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsCheckbox from './TsCheckbox.vue'

const meta = {
  title: 'Components/TsCheckbox',
  component: TsCheckbox,
  tags: ['autodocs'],
  args: { label: 'Accept the terms' },
} satisfies Meta<typeof TsCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Checked: Story = { args: { modelValue: true } }
export const Indeterminate: Story = { args: { indeterminate: true, label: 'Select all' } }
export const WithHint: Story = { args: { hint: 'You can unsubscribe at any time.' } }
export const ErrorState: Story = { args: { error: 'You must accept to continue.' } }
export const Disabled: Story = { args: { disabled: true } }
export const DisabledChecked: Story = { args: { disabled: true, modelValue: true } }

export const Dark: Story = {
  args: { modelValue: true },
  decorators: [() => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' })],
}

export const ToggleInteraction: Story = {
  render: (args) => ({
    components: { TsCheckbox },
    setup() {
      const checked = ref(false)
      return { args, checked }
    },
    template: '<TsCheckbox v-bind="args" v-model="checked" />',
  }),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'Accept the terms' })
    await userEvent.click(box)
    await expect(box).toBeChecked()
    box.focus()
    await userEvent.keyboard(' ')
    await expect(box).not.toBeChecked()
  },
}
