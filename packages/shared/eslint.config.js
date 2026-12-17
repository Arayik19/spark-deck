import js from '@eslint/js';
import sparkDeck from '@spark-deck/eslint-plugin';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: {'spark-deck': sparkDeck},
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {argsIgnorePattern: '^_', varsIgnorePattern: '^_'},
      ],
      // rules/imports-and-exports.md
      'spark-deck/import-groups': 'error',
      'spark-deck/no-default-export': 'error',
    },
  },
  {
    // ESLint loads this file by its default export.
    files: ['eslint.config.js'],
    rules: {'spark-deck/no-default-export': 'off'},
  },
);
