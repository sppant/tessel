import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TsCard from './TsCard.vue'

const meta = {
  title: 'Components/TsCard',
  component: TsCard,
  tags: ['autodocs'],
  args: { as: 'div', variant: 'elevated' },
  render: (args) => ({
    components: { TsCard },
    setup: () => ({ args }),
    template: `<TsCard v-bind="args" style="max-width: 24rem">
      <template #header>Workspace</template>
      <p>Everything your team needs, laid out like tiles on a table.</p>
      <template #footer><span class="text-fg-muted text-sm">Updated today</span></template>
    </TsCard>`,
  }),
} satisfies Meta<typeof TsCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Outlined: Story = { args: { variant: 'outlined' } }
export const AsArticle: Story = { args: { as: 'article' } }
export const AsSection: Story = { args: { as: 'section' } }

export const BodyOnly: Story = {
  render: (args) => ({
    components: { TsCard },
    setup: () => ({ args }),
    template: '<TsCard v-bind="args" style="max-width: 24rem"><p>Just a body. No header or footer wrappers are rendered.</p></TsCard>',
  }),
}

export const Dark: Story = {
  decorators: [
    () => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' }),
  ],
}
