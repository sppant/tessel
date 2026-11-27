import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsPagination from './TsPagination.vue'

const meta = {
  title: 'Components/TsPagination',
  component: TsPagination,
  tags: ['autodocs'],
  args: { page: 1, pageCount: 5 },
  render: (args) => ({
    components: { TsPagination },
    setup() {
      const page = ref(args.page)
      return { args, page }
    },
    template: '<TsPagination v-bind="args" v-model:page="page" />',
  }),
} satisfies Meta<typeof TsPagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const ManyPages: Story = { args: { page: 10, pageCount: 40 } }
export const WiderWindow: Story = { args: { page: 10, pageCount: 40, siblingCount: 2 } }
export const FirstPage: Story = { args: { page: 1, pageCount: 40 } }
export const LastPage: Story = { args: { page: 40, pageCount: 40 } }
export const SinglePage: Story = { args: { page: 1, pageCount: 1 } }

export const Interactive: Story = {
  args: { page: 1, pageCount: 20 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    await expect(canvas.getByRole('button', { name: 'Page 2' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Page 20' }))
    await expect(canvas.getByRole('button', { name: 'Next page' })).toBeDisabled()
  },
}

export const Dark: Story = {
  args: { page: 10, pageCount: 40 },
  decorators: [() => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' })],
}
