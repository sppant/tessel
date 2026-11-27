import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TsBadge from './TsBadge.vue'

const meta = {
  title: 'Components/TsBadge',
  component: TsBadge,
  tags: ['autodocs'],
  args: { variant: 'neutral' },
  render: (args) => ({
    components: { TsBadge },
    setup: () => ({ args }),
    template: '<TsBadge v-bind="args">Label</TsBadge>',
  }),
} satisfies Meta<typeof TsBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Primary: Story = { args: { variant: 'primary' } }
export const Success: Story = { args: { variant: 'success' } }
export const Warning: Story = { args: { variant: 'warning' } }
export const Danger: Story = { args: { variant: 'danger' } }
export const Info: Story = { args: { variant: 'info' } }

export const AllVariants: Story = {
  render: () => ({
    components: { TsBadge },
    template: `<div class="flex flex-wrap gap-2">
      <TsBadge variant="neutral">Draft</TsBadge>
      <TsBadge variant="primary">Active</TsBadge>
      <TsBadge variant="success">Paid</TsBadge>
      <TsBadge variant="warning">Pending</TsBadge>
      <TsBadge variant="danger">Failed</TsBadge>
      <TsBadge variant="info">New</TsBadge>
    </div>`,
  }),
}

export const Dark: Story = {
  decorators: [
    () => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' }),
  ],
  render: AllVariants.render,
}
