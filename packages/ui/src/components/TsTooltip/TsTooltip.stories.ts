import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import TsTooltip from './TsTooltip.vue'

const btn =
  'rounded-md border border-border bg-surface px-3 py-2 text-sm text-fg hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

const meta = {
  title: 'Components/TsTooltip',
  component: TsTooltip,
  tags: ['autodocs'],
  args: { text: 'Save your work', placement: 'top', delay: 300 },
  decorators: [() => ({ template: '<div class="flex justify-center p-16"><story /></div>' })],
  render: (args) => ({
    components: { TsTooltip },
    setup: () => ({ args, btn }),
    template:
      '<TsTooltip v-bind="args"><button type="button" :class="btn">Save</button></TsTooltip>',
  }),
} satisfies Meta<typeof TsTooltip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Bottom: Story = { args: { placement: 'bottom' } }
export const Left: Story = { args: { placement: 'left' } }
export const Right: Story = { args: { placement: 'right' } }

export const Dark: Story = {
  decorators: [
    () => ({
      template: '<div data-theme="dark" class="p-16 bg-bg flex justify-center"><story /></div>',
    }),
  ],
}

export const ShowOnFocusAndEscape: Story = {
  args: { delay: 0 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Save' })
    await expect(button).toHaveFocus()
    await waitFor(() => expect(canvas.getByRole('tooltip')).toHaveTextContent('Save your work'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.queryByRole('tooltip')).toBeNull())
    await expect(button).toHaveFocus()
  },
}
