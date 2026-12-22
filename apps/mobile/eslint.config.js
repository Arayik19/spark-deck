// https://docs.expo.dev/guides/using-eslint/
const {defineConfig} = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const sparkDeck = require('@spark-deck/eslint-plugin');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*'],
  },
  {
    // eslint-plugin-react's version detection crashes on ESLint 10, which
    // stopped expo lint from checking anything. Pin the version instead.
    settings: {react: {version: '19.3'}},
  },
  {
    // rules/imports-and-exports.md
    plugins: {'spark-deck': sparkDeck},
    rules: {
      'spark-deck/import-groups': 'error',
      'spark-deck/no-default-export': 'error',
      'spark-deck/prop-order': 'error',
      // rules/arrow-functions.md
      'spark-deck/arrow-functions': 'error',
      // rules/styles.md
      'spark-deck/separate-styles': 'error',
      // Superseded by spark-deck/import-groups, which allows the blank line
      // between the type imports and the rest.
      'import/first': 'off',
    },
  },
  {
    // Expo Router loads each route and layout by its default export.
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {'spark-deck/no-default-export': ['error', {allowIdentifier: true}]},
  },
  {
    // Tools load these config files by their default export.
    files: ['*.config.{js,ts}'],
    rules: {'spark-deck/no-default-export': 'off'},
  },
]);
