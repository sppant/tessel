import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsModal from './TsModal.vue'

const btn =
  'rounded-md bg-primary px-4 py-2 text-sm text-primary-fg hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg'
const btnGhost =
  'rounded-md border border-border px-4 py-2 text-sm text-fg hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

const meta = {
  title: 'Components/TsModal',
  component: TsModal,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: { title: 'Delete project', description: 'This action cannot be undone.' },
  render: (args) => ({
    components: { TsModal },
    setup() {
      const open = ref(Boolean(args.open))
      return { args, open, btn, btnGhost }
    },
    template: `
      <div>
        <button type="button" :class="btn" @click="open = true">Open modal</button>
        <TsModal v-bind="args" v-model:open="open">
          <p>Deleting the project removes all of its files for everyone on the team.</p>
          <template #footer>
            <button type="button" :class="btnGhost" @click="open = false">Cancel</button>
            <button type="button" :class="btn" @click="open = false">Delete</button>
          </template>
        </TsModal>
      </div>`,
  }),
} satisfies Meta<typeof TsModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = { args: { open: true } }

export const WithoutDescription: Story = { args: { open: true, description: undefined } }

export const StaticBackdrop: Story = {
  args: { open: true, closeOnOverlay: false, closeOnEsc: false },
}

export const Dark: Story = {
  args: { open: true },
  decorators: [
    () => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' }),
  ],
}

export const OpenAndEscape: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    await userEvent.click(canvas.getByRole('button', { name: 'Open modal' }))
    const dialog = await body.findByRole('dialog', { name: 'Delete project' })
    await expect(dialog).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await expect(body.queryByRole('dialog')).toBeNull()
    await expect(canvas.getByRole('button', { name: 'Open modal' })).toHaveFocus()
  },
}
