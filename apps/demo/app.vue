<script setup lang="ts">
import { TsToaster } from '@tessel/ui'
import { useAppTheme } from '~/composables/useAppTheme'

const { theme, toggleTheme } = useAppTheme()
</script>

<template>
  <div class="app">
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="app-header">
      <span class="brand">
        <svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <rect x="2" y="2" width="9" height="9" rx="2.5" />
          <rect x="13" y="2" width="9" height="9" rx="2.5" opacity="0.55" />
          <rect x="2" y="13" width="9" height="9" rx="2.5" opacity="0.55" />
          <rect x="13" y="13" width="9" height="9" rx="2.5" />
        </svg>
        Tessel
      </span>
      <button
        type="button"
        class="theme-toggle"
        data-testid="theme-toggle"
        :aria-pressed="theme === 'dark'"
        @click="toggleTheme"
      >
        Dark theme
      </button>
    </header>
    <main id="main" class="app-main">
      <NuxtPage />
    </main>
    <TsToaster />
  </div>
</template>
