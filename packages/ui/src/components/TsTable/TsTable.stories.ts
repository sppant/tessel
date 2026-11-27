import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ref } from 'vue'
import TsBadge from '../TsBadge/TsBadge.vue'
import TsTable from './TsTable.vue'
import type { TsTableSort } from './TsTable.vue'

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'seats', label: 'Seats', sortable: true, align: 'end' as const },
]

const rows = [
  { id: 1, name: 'Ada Lovelace', role: 'Engineer', status: 'Active', seats: 4 },
  { id: 2, name: 'Grace Hopper', role: 'Admin', status: 'Invited', seats: 12 },
  { id: 3, name: 'Alan Turing', role: 'Researcher', status: 'Active', seats: 2 },
  { id: 4, name: 'Katherine Johnson', role: 'Analyst', status: 'Suspended', seats: 7 },
]

const meta = {
  title: 'Components/TsTable',
  component: TsTable,
  tags: ['autodocs'],
  args: { columns, rows, rowKey: 'id', caption: 'Team members' },
  render: (args) => ({
    components: { TsTable },
    setup: () => ({ args }),
    template: '<TsTable v-bind="args" />',
  }),
} satisfies Meta<typeof TsTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sorted: Story = {
  args: { sort: { key: 'seats', direction: 'desc' } },
}

export const Loading: Story = { args: { loading: true } }

export const Empty: Story = { args: { rows: [], emptyText: 'No team members yet' } }

export const CustomCells: Story = {
  render: (args) => ({
    components: { TsTable, TsBadge },
    setup: () => ({ args }),
    template: `<TsTable v-bind="args">
      <template #cell-status="{ value }">
        <TsBadge :variant="value === 'Active' ? 'success' : value === 'Invited' ? 'info' : 'danger'">{{ value }}</TsBadge>
      </template>
    </TsTable>`,
  }),
}

export const Interactive: Story = {
  render: (args) => ({
    components: { TsTable },
    setup() {
      const sort = ref<TsTableSort | null>(null)
      return { args, sort }
    },
    template: '<TsTable v-bind="args" v-model:sort="sort" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const header = canvas.getByRole('columnheader', { name: /Name/ })
    await userEvent.click(within(header).getByRole('button'))
    await expect(header).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(within(header).getByRole('button'))
    await expect(header).toHaveAttribute('aria-sort', 'descending')
  },
}

export const Dark: Story = {
  decorators: [
    () => ({ template: '<div data-theme="dark" class="p-6 bg-bg"><story /></div>' }),
  ],
}
