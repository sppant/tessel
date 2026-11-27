import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsSelect from './TsSelect.vue'

const options = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  { value: 'team', label: 'Team' },
  { value: 'enterprise', label: 'Enterprise', disabled: true },
]

const meta = {
  title: 'Components/TsSelect',
  component: TsSelect,
  tags: ['autodocs'],
  args: { label: 'Plan', options },
} satisfies Meta<typeof TsSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { modelValue: 'pro' } }
export const WithPlaceholder: Story = { args: { placeholder: 'Choose a plan' } }
export const NumericValues: Story = {
  args: {
    label: 'Seats',
    modelValue: 5,
    options: [
      { value: 1, label: '1 seat' },
      { value: 5, label: '5 seats' },
      { value: 10, label: '10 seats' },
    ],
  },
}
export const WithHint: Story = { args: { hint: 'You can change this later.' } }
export const Required: Story = { args: { required: true, placeholder: 'Choose a plan' } }
export const ErrorState: Story = {
  args: { error: 'Select a plan to continue.', placeholder: 'Choose a plan' },
}
export const Disabled: Story = { args: { disabled: true, modelValue: 'free' } }

export const Dark: Story = {
  args: { modelValue: 'pro' },
  decorators: [() => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' })],
}

export const SelectInteraction: Story = {
  render: (args) => ({
    components: { TsSelect },
    setup() {
      const value = ref<string | number | null>(null)
      return { args, value }
    },
    template:
      '<div><TsSelect v-bind="args" v-model="value" /><p data-testid="echo">{{ value }}</p></div>',
  }),
  args: { placeholder: 'Choose a plan' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.selectOptions(canvas.getByLabelText('Plan'), 'team')
    await expect(canvas.getByTestId('echo')).toHaveTextContent('team')
  },
}
