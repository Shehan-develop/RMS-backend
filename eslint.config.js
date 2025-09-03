import js from '@eslint/js';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';

export default [
  js.configs.recommended,
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
        project: './tsconfig.json',
      },
      globals: {
        process: 'readonly',
        console: 'readonly',
        require: 'readonly',
        module: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': typescript,
    },
    rules: {
      // TypeScript specific rules - relaxed for now
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/no-var-requires': 'error',
      
      // General rules - relaxed for now
      'no-console': 'warn',
      'no-debugger': 'error',
      'no-duplicate-imports': 'warn',
      'no-unused-expressions': 'error',
      'prefer-const': 'warn',
      'no-var': 'warn',
      
      // Code quality rules - relaxed for now
      'complexity': 'off',
      'max-depth': 'off',
      'max-lines': 'off',
      'max-params': 'off',
      
      // Async rules - relaxed for now
      'require-await': 'warn',
      'no-async-promise-executor': 'error',
      
      // Global definitions
      'no-undef': 'off',
    },
  },
  {
    ignores: ['dist/', 'node_modules/', 'coverage/'],
  },
];
