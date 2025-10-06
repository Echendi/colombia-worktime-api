import babelParser from '@babel/eslint-parser'
import pluginJs from '@eslint/js'
import configPrettier from 'eslint-config-prettier'
import pluginPerfectionist from 'eslint-plugin-perfectionist'
import pluginPrettier from 'eslint-plugin-prettier'
import pluginReact from 'eslint-plugin-react'
import pluginReactHooks from 'eslint-plugin-react-hooks'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import globals from 'globals'

/** @type {import('eslint').Linter.Config[]} */
export default [
  {
    files: ['**/*.{js,mjs,cjs,jsx,ts,tsx}'],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        babelOptions: {
          presets: ['@babel/preset-react'],
        },
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        __dirname: 'readonly',
        process: 'readonly',
      },
    },
  },
  pluginJs.configs.recommended,
  {
    plugins: {
      react: pluginReact,
      'react-hooks': pluginReactHooks,
      prettier: pluginPrettier,
      perfectionist: pluginPerfectionist,
      'simple-import-sort': simpleImportSort,
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
      'react/react-in-jsx-scope': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'prettier/prettier': 'off',
      'perfectionist/sort-classes': ['error', { order: 'asc', type: 'alphabetical' }],
      'perfectionist/sort-imports': ['error', { order: 'asc', type: 'natural' }],
      'perfectionist/sort-interfaces': ['error', { order: 'asc', type: 'natural' }],
      'simple-import-sort/exports': 'error',
      'simple-import-sort/imports': 'off',
    },
  },
  configPrettier,
]
