import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TsToast from './TsToast.vue'

const meta = {
  title: 'Components/TsToast',
  component: TsToast,
  tags: ['autodocs'],
  args: { title: 'Changes saved', description: 'Your project was updated.', duration: 0 },
  decorators: [() => ({ template: '<div class="max-w-sm p-6"><story /></div>' })],
} satisfies Meta<typeof TsToast>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Success: Story = { args: { variant: 'success' } }
export const Warning: Story = { args: { variant: 'warning', title: 'Storage almost full' } }
export const Danger: Story = {
  args: { variant: 'danger', title: 'Upload failed', description: 'Check your connection.' },
}
export const Info: Story = { args: { variant: 'info', title: 'New version available' } }
export const TitleOnly: Story = { args: { description: undefined } }

export const Dark: Story = {
  decorators: [
    () => ({ template: '<div data-theme="dark" class="max-w-sm p-6 bg-bg"><story /></div>' }),
  ],
}
