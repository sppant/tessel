import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsTextarea from './TsTextarea.vue'

const meta = {
  title: 'Components/TsTextarea',
  component: TsTextarea,
  tags: ['autodocs'],
  args: { label: 'Message', placeholder: 'Tell us more…' },
} satisfies Meta<typeof TsTextarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const TallRows: Story = { args: { rows: 8 } }
export const WithHint: Story = { args: { hint: 'Up to 500 characters.' } }
export const Required: Story = { args: { required: true } }
export const ErrorState: Story = { args: { error: 'Message is required.' } }
export const Disabled: Story = { args: { disabled: true, modelValue: 'Locked content' } }

export const Dark: Story = {
  decorators: [() => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' })],
}

export const TypingInteraction: Story = {
  render: (args) => ({
    components: { TsTextarea },
    setup() {
      const value = ref('')
      return { args, value }
    },
    template:
      '<div><TsTextarea v-bind="args" v-model="value" /><p data-testid="echo">{{ value }}</p></div>',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText('Message'), 'Hello there')
    await expect(canvas.getByTestId('echo')).toHaveTextContent('Hello there')
  },
}
