import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsInput from './TsInput.vue'

const meta = {
  title: 'Components/TsInput',
  component: TsInput,
  tags: ['autodocs'],
  args: { label: 'Email', placeholder: 'you@example.com' },
} satisfies Meta<typeof TsInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithHint: Story = { args: { hint: 'We will never share your email.' } }
export const Required: Story = { args: { required: true } }
export const ErrorState: Story = {
  args: { error: 'Enter a valid email address.', modelValue: 'nope' },
}
export const Disabled: Story = { args: { disabled: true, modelValue: 'locked@example.com' } }
export const ReadOnly: Story = { args: { readonly: true, modelValue: 'read-only@example.com' } }

export const WithSlots: Story = {
  render: (args) => ({
    components: { TsInput },
    setup: () => ({ args }),
    template: `
      <TsInput v-bind="args" label="Price" type="number">
        <template #leading><span aria-hidden="true">$</span></template>
        <template #trailing><span>USD</span></template>
      </TsInput>`,
  }),
}

export const Dark: Story = {
  args: { hint: 'Dark theme' },
  decorators: [() => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' })],
}

export const TypingInteraction: Story = {
  render: (args) => ({
    components: { TsInput },
    setup() {
      const value = ref('')
      return { args, value }
    },
    template:
      '<div><TsInput v-bind="args" v-model="value" /><p data-testid="echo">{{ value }}</p></div>',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText('Email'), 'ada@example.com')
    await expect(canvas.getByTestId('echo')).toHaveTextContent('ada@example.com')
  },
}
