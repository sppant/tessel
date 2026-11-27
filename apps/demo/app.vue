<script setup lang="ts">
import { TsToaster } from '@tessel/ui'
import { useAppTheme } from '~/composables/useAppTheme'

const { theme, toggleTheme } = useAppTheme()
</script>

<template>
  <div class="app">
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="app-header">
      <span class="brand">Tessel</span>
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
