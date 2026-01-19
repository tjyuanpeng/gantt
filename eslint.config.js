import antfu from '@antfu/eslint-config'

export default antfu({
  lessOpinionated: true,
  type: 'app',
  vue: true,
  typescript: true,
  formatters: {
    css: true,
    html: true,
    markdown: true,
  },
  ignores: [
    './src/pages/dhtmlx-gantt',
  ],
}, {
  rules: {
    'no-console': 'off',
    'style/brace-style': ['error', '1tbs', { allowSingleLine: true }],
    'vue/brace-style': ['error', '1tbs', { allowSingleLine: true }],
  },
})
