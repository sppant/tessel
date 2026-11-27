import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import vue from 'eslint-plugin-vue'
import vuejsAccessibility from 'eslint-plugin-vuejs-accessibility'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/storybook-static/**',
      '**/.nuxt/**',
      '**/.output/**',
      '.worktrees/**',
      '**/node_modules/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs['flat/recommended'],
  ...vuejsAccessibility.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
      },
    },
  },
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    rules: {
      // Omitting attrs via rest destructuring (`const { class: _c, ...rest } = attrs`) is intentional.
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      // Our labels are associated with `for`/`id` (generated with useId), not nested; either form is valid.
      'vuejs-accessibility/label-has-for': ['error', { required: { some: ['nesting', 'id'] } }],
    },
  },
  {
    // Nuxt routes pages by file name, so `pages/index.vue` cannot be multi-word.
    files: ['apps/demo/pages/**/*.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  {
    // These two components have a single root element, so an inline disable comment would turn the
    // template into a fragment. Their root `mouseenter/mouseleave/focusin/focusout` listeners only
    // track hover/focus (tooltip visibility, toast timer pause); they expose no action. The actual
    // controls (the trigger, the dismiss button) are separate focusable elements.
    files: [
      'packages/ui/src/components/TsTooltip/TsTooltip.vue',
      'packages/ui/src/components/TsToast/TsToast.vue',
    ],
    rules: { 'vuejs-accessibility/no-static-element-interactions': 'off' },
  },
  {
    // Tests and stories define several tiny helper components inline on purpose.
    files: ['**/*.test.ts', '**/*.stories.ts'],
    rules: { 'vue/one-component-per-file': 'off' },
  },
  prettier,
)
