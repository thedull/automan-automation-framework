import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  { ignores: ['node_modules', 'playwright-report', 'test-results', 'blob-report', '.venv*', 'knowledge/**/evidence', '**/*.cjs'] },
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  { files: ['*.mjs'], ...tseslint.configs.disableTypeChecked },
  {
    // Tests: Playwright best practices, and no locators outside page objects.
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-focused-test': 'error',
      'playwright/no-skipped-test': 'error',
      'playwright/no-force-option': 'error',
      'playwright/no-networkidle': 'error',
      'playwright/prefer-web-first-assertions': 'error',
      'playwright/expect-expect': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.property.name=/^(locator|getBy[A-Z].*|\\$|\\$\\$)$/]",
          message: 'No locators in tests. Add the element to a page object and use it from there.',
        },
      ],
      'no-restricted-imports': [
        'error',
        { paths: [{ name: '@playwright/test', message: "Import test and expect from the app's fixtures." }] },
      ],
    },
  },
  {
    // The shell must not depend on any app pack.
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['**/apps/**'], message: 'src/core must not import app packs.' }] }],
    },
  },
  {
    // Page objects: locators and actions only.
    files: ['src/apps/**/pages/**/*.ts', 'src/apps/**/components/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: "CallExpression[callee.name='expect']", message: 'Assertions belong in tests, not page objects.' },
        { selector: "CallExpression[callee.property.name='waitForTimeout']", message: 'No fixed waits.' },
      ],
    },
  },
);
