import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import TsToaster from './TsToaster.vue'
import { useToast } from './useToast'

const btn =
  'rounded-md bg-primary px-4 py-2 text-sm text-primary-fg hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

const meta = {
  title: 'Components/TsToaster',
  component: TsToaster,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    components: { TsToaster },
    setup() {
      const { toast } = useToast()
      const show = (variant: 'neutral' | 'success' | 'danger') =>
        toast({
          title: `A ${variant} toast`,
          description: 'Triggered from the story.',
          variant,
          duration: 0,
        })
      return { args, show, btn }
    },
    template: `
      <div class="flex min-h-64 gap-2 p-6">
        <button type="button" :class="btn" @click="show('neutral')">Neutral</button>
        <button type="button" :class="btn" @click="show('success')">Success</button>
        <button type="button" :class="btn" @click="show('danger')">Danger</button>
        <TsToaster v-bind="args" />
      </div>`,
  }),
} satisfies Meta<typeof TsToaster>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomLabel: Story = { args: { label: 'Alerts' } }

export const Dark: Story = {
  decorators: [
    () => ({ template: '<div data-theme="dark" class="min-h-64 bg-bg"><story /></div>' }),
  ],
}

export const TriggerAndDismiss: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Danger' })
    await userEvent.click(trigger)
    const alert = await canvas.findByRole('alert')
    await expect(alert).toHaveTextContent('A danger toast')
    await expect(trigger).toHaveFocus() // toasts never steal focus
    await userEvent.click(within(alert).getByRole('button', { name: 'Dismiss notification' }))
    await waitFor(() => expect(canvas.queryByRole('alert')).toBeNull())
  },
}
