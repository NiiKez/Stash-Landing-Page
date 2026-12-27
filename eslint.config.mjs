import next from '@next/eslint-plugin-next';
import hooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import ts from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['.next/', 'out/', 'next-env.d.ts', 'playwright-report/', 'test-results/']),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [ts.configs.recommendedTypeChecked, hooks.configs.flat.recommended, next.configs['core-web-vitals']],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }],
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: false }], // an async onClick is fine
      '@next/next/no-img-element': 'off', // plain files: there is no server that could make smaller pictures
      '@next/next/no-html-link-for-pages': 'off', // a plain link needs no JavaScript
    },
  },
  { files: ['**/*.mjs'], extends: [ts.configs.recommended] },
);
