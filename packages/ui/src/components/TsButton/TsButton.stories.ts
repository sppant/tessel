import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import TsButton from './TsButton.vue'

const meta = {
  title: 'Components/TsButton',
  component: TsButton,
  tags: ['autodocs'],
  args: { onClick: fn() },
  render: (args) => ({
    components: { TsButton },
    setup: () => ({ args }),
    template: '<TsButton v-bind="args">Save changes</TsButton>',
  }),
} satisfies Meta<typeof TsButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Ghost: Story = { args: { variant: 'ghost' } }
export const Danger: Story = { args: { variant: 'danger' } }
export const Small: Story = { args: { size: 'sm' } }
export const Large: Story = { args: { size: 'lg' } }
export const Disabled: Story = { args: { disabled: true } }
export const Loading: Story = { args: { loading: true } }

export const WithIcons: Story = {
  render: (args) => ({
    components: { TsButton },
    setup: () => ({ args }),
    template: `
      <TsButton v-bind="args">
        <template #leading><span aria-hidden="true">+</span></template>
        New item
        <template #trailing><span aria-hidden="true">→</span></template>
      </TsButton>`,
  }),
}

export const Dark: Story = {
  decorators: [
    () => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' }),
  ],
}

export const ClickInteraction: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save changes' })
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  },
}

export const LoadingIgnoresClicks: Story = {
  args: { loading: true },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button')
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}
