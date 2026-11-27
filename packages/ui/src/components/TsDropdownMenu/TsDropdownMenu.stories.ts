import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import TsDropdownMenu from './TsDropdownMenu.vue'

const items = [
  { id: 'edit', label: 'Edit' },
  { id: 'duplicate', label: 'Duplicate' },
  { id: 'archive', label: 'Archive', disabled: true },
  { id: 'delete', label: 'Delete', danger: true },
]

const meta = {
  title: 'Components/TsDropdownMenu',
  component: TsDropdownMenu,
  tags: ['autodocs'],
  args: { label: 'Actions', items, onSelect: fn() },
  decorators: [() => ({ template: '<div class="min-h-56 p-6"><story /></div>' })],
} satisfies Meta<typeof TsDropdownMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithDisabledAndDanger: Story = {
  args: { label: 'More', items },
}

export const CustomTrigger: Story = {
  render: (args) => ({
    components: { TsDropdownMenu },
    setup: () => ({ args }),
    template:
      '<TsDropdownMenu v-bind="args"><template #trigger><span>Account</span></template></TsDropdownMenu>',
  }),
}

export const Dark: Story = {
  decorators: [
    () => ({ template: '<div data-theme="dark" class="min-h-56 p-6 bg-bg"><story /></div>' }),
  ],
}

export const KeyboardSelect: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Actions' })
    trigger.focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(canvas.getByRole('menuitem', { name: 'Edit' })).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}')
    await expect(canvas.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}') // skips disabled "Archive"
    await expect(canvas.getByRole('menuitem', { name: 'Delete' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onSelect).toHaveBeenCalledWith('delete')
    await expect(canvas.queryByRole('menu')).toBeNull()
    await expect(trigger).toHaveFocus()
  },
}
