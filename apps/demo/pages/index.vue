<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import {
  TsBadge,
  TsButton,
  TsCard,
  TsCheckbox,
  TsInput,
  TsModal,
  TsPagination,
  TsSelect,
  TsSwitch,
  TsTable,
  TsTabs,
  TsTextarea,
  useToast,
} from '@tessel/ui'

type Member = {
  id: number
  name: string
  email: string
  role: string
  status: 'Active' | 'Invited' | 'Suspended'
}

type SortState = { key: string; direction: 'asc' | 'desc' }

const { toast } = useToast()

// Tabs
const tabs = [
  { value: 'profile', label: 'Profile' },
  { value: 'team', label: 'Team' },
  { value: 'notifications', label: 'Notifications' },
]
const activeTab = ref('profile')

// Profile form
const profile = reactive({
  name: '',
  email: '',
  bio: '',
  role: null as string | null,
  newsletter: false,
})
const errors = reactive<{ name?: string; email?: string; bio?: string; role?: string }>({})
const roleOptions = [
  { value: 'designer', label: 'Designer' },
  { value: 'engineer', label: 'Engineer' },
  { value: 'manager', label: 'Product manager' },
]
const formEl = ref<HTMLFormElement | null>(null)

function validate(): boolean {
  errors.name = profile.name.trim() ? undefined : 'Enter your name.'
  errors.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
    ? undefined
    : 'Enter a valid email address.'
  errors.bio = profile.bio.length > 200 ? 'Keep your bio under 200 characters.' : undefined
  errors.role = profile.role ? undefined : 'Choose a role.'
  return !errors.name && !errors.email && !errors.bio && !errors.role
}

async function onSubmit(): Promise<void> {
  if (validate()) {
    toast({
      title: 'Profile saved',
      description: 'Your changes have been saved.',
      variant: 'success',
    })
    return
  }
  // Move focus to the first control that the components marked invalid.
  await nextTick()
  formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
}

// Notifications
const notifications = reactive({ digest: true, product: false, mentions: true })

// Team table
const members = ref<Member[]>([
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'Engineer', status: 'Active' },
  { id: 2, name: 'Grace Hopper', email: 'grace@example.com', role: 'Manager', status: 'Active' },
  { id: 3, name: 'Alan Turing', email: 'alan@example.com', role: 'Engineer', status: 'Invited' },
  {
    id: 4,
    name: 'Katherine Johnson',
    email: 'katherine@example.com',
    role: 'Designer',
    status: 'Active',
  },
  {
    id: 5,
    name: 'Margaret Hamilton',
    email: 'margaret@example.com',
    role: 'Engineer',
    status: 'Suspended',
  },
  {
    id: 6,
    name: 'Dorothy Vaughan',
    email: 'dorothy@example.com',
    role: 'Manager',
    status: 'Active',
  },
  {
    id: 7,
    name: 'Edsger Dijkstra',
    email: 'edsger@example.com',
    role: 'Engineer',
    status: 'Invited',
  },
  {
    id: 8,
    name: 'Barbara Liskov',
    email: 'barbara@example.com',
    role: 'Designer',
    status: 'Active',
  },
  { id: 9, name: 'Donald Knuth', email: 'donald@example.com', role: 'Engineer', status: 'Active' },
  {
    id: 10,
    name: 'Radia Perlman',
    email: 'radia@example.com',
    role: 'Manager',
    status: 'Suspended',
  },
  {
    id: 11,
    name: 'Linus Torvalds',
    email: 'linus@example.com',
    role: 'Engineer',
    status: 'Active',
  },
  { id: 12, name: 'Hedy Lamarr', email: 'hedy@example.com', role: 'Designer', status: 'Invited' },
])
const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'actions', label: 'Actions', align: 'end' as const },
]
const pageSize = 5
const page = ref(1)
const sort = ref<SortState | null>(null)

// Sorting and paging are done here (the table runs in manualSort mode) so sorting spans every page.
const sortedMembers = computed<Member[]>(() => {
  const active = sort.value
  if (!active) return members.value
  const key = active.key as keyof Member
  const factor = active.direction === 'asc' ? 1 : -1
  return [...members.value].sort((a, b) => String(a[key]).localeCompare(String(b[key])) * factor)
})
const pageCount = computed(() => Math.max(1, Math.ceil(members.value.length / pageSize)))
const pageRows = computed<Member[]>(() =>
  sortedMembers.value.slice((page.value - 1) * pageSize, page.value * pageSize),
)

function statusVariant(status: unknown): 'success' | 'info' | 'danger' {
  if (status === 'Active') return 'success'
  if (status === 'Invited') return 'info'
  return 'danger'
}

function onSort(next: SortState | null): void {
  sort.value = next
  page.value = 1
}

// Remove member confirmation
const memberToRemove = ref<Member | null>(null)
const confirmOpen = computed({
  get: () => memberToRemove.value !== null,
  set: (open: boolean) => {
    if (!open) memberToRemove.value = null
  },
})
const teamHeading = ref<HTMLElement | null>(null)

function askRemove(row: Record<string, unknown>): void {
  memberToRemove.value = members.value.find((m) => m.id === row['id']) ?? null
}

function confirmRemove(): void {
  const target = memberToRemove.value
  if (!target) return
  members.value = members.value.filter((m) => m.id !== target.id)
  if (page.value > pageCount.value) page.value = pageCount.value
  memberToRemove.value = null
  toast({
    title: 'Member removed',
    description: `${target.name} no longer has access.`,
    variant: 'success',
  })
  // The Remove button that opened the dialog is gone; give focus a sensible place.
  void nextTick(() => setTimeout(() => teamHeading.value?.focus(), 0))
}
</script>

<template>
  <div class="stack">
    <div class="page-header">
      <TsBadge variant="primary">Tessel demo</TsBadge>
      <h1 class="page-title">Settings</h1>
      <p class="page-lead">Manage your profile, your team and how you hear from us.</p>
    </div>

    <TsTabs v-model="activeTab" :tabs="tabs" label="Settings sections">
      <template #panel-profile>
        <div class="panel">
          <TsCard as="section" variant="elevated">
            <template #header>Profile</template>
            <form ref="formEl" class="form-grid" novalidate @submit.prevent="onSubmit">
              <TsInput
                v-model="profile.name"
                name="name"
                label="Full name"
                required
                :error="errors.name"
              />
              <TsInput
                v-model="profile.email"
                name="email"
                type="email"
                label="Email"
                hint="We only use this for account notices."
                required
                :error="errors.email"
              />
              <TsSelect
                v-model="profile.role"
                name="role"
                label="Role"
                placeholder="Select a role"
                :options="roleOptions"
                required
                :error="errors.role"
              />
              <TsTextarea
                v-model="profile.bio"
                name="bio"
                label="Bio"
                hint="Up to 200 characters."
                :rows="4"
                :error="errors.bio"
              />
              <TsCheckbox
                v-model="profile.newsletter"
                name="newsletter"
                label="Send me the monthly newsletter"
              />
              <div class="form-actions">
                <TsButton type="submit">Save changes</TsButton>
              </div>
            </form>
          </TsCard>
        </div>
      </template>

      <template #panel-team>
        <div class="panel">
          <TsCard as="section" variant="outlined">
            <template #header>
              <h2 id="team-heading" ref="teamHeading" class="panel-heading" tabindex="-1">
                Team members
              </h2>
            </template>
            <div class="stack">
              <TsTable
                caption="Team members"
                row-key="id"
                :columns="columns"
                :rows="pageRows"
                :sort="sort"
                manual-sort
                empty-text="No team members yet"
                @update:sort="onSort"
              >
                <template #cell-name="{ value }">
                  <span class="member-name">{{ value }}</span>
                </template>
                <template #cell-status="{ value }">
                  <TsBadge :variant="statusVariant(value)">{{ value }}</TsBadge>
                </template>
                <template #cell-actions="{ row }">
                  <button type="button" class="row-action" @click="askRemove(row)">
                    Remove<span class="visually-hidden"> {{ row['name'] }}</span>
                  </button>
                </template>
              </TsTable>
              <div class="table-footer">
                <p class="muted">Showing {{ pageRows.length }} of {{ members.length }} members</p>
                <TsPagination v-if="pageCount > 1" v-model:page="page" :page-count="pageCount" />
              </div>
            </div>
          </TsCard>
        </div>
      </template>

      <template #panel-notifications>
        <div class="panel">
          <TsCard as="section" variant="elevated">
            <template #header>Notifications</template>
            <div class="stack">
              <TsSwitch
                v-model="notifications.digest"
                label="Weekly digest"
                hint="A summary of activity, every Monday."
              />
              <TsSwitch v-model="notifications.product" label="Product updates" />
              <TsCheckbox
                v-model="notifications.mentions"
                label="Email me when someone mentions me"
              />
            </div>
          </TsCard>
        </div>
      </template>
    </TsTabs>

    <TsModal
      v-model:open="confirmOpen"
      title="Remove team member"
      :description="
        memberToRemove ? `${memberToRemove.name} will lose access to this workspace.` : undefined
      "
    >
      <p class="muted">This cannot be undone from this demo.</p>
      <template #footer>
        <div class="modal-actions">
          <TsButton variant="secondary" @click="confirmOpen = false">Cancel</TsButton>
          <TsButton variant="danger" @click="confirmRemove">Remove member</TsButton>
        </div>
      </template>
    </TsModal>
  </div>
</template>
