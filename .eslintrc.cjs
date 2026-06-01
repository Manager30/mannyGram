module.exports = {
  root: true,
  extends: ['next/core-web-vitals'],
  rules: {
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': ['warn', { additionalHooks: '\buseMemo\b' }],
    'react/no-unescaped-entities': ['error', { forbid: ['>', '}', ']', '\'', '"'] }],
  },
}
