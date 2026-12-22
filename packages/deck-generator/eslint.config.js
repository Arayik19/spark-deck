import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import sparkDeck from '@spark-deck/eslint-plugin';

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
      'spark-deck/prop-order': 'error',
      // rules/arrow-functions.md
      'spark-deck/arrow-functions': 'error',
    },
  },
  {
    // ESLint loads this file by its default export.
    files: ['eslint.config.js'],
    rules: {'spark-deck/no-default-export': 'off'},
  },
);
