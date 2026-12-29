import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

/** Impede que uma camada importe outra que ela não deve conhecer. */
function proibirImportar(...camadas) {
  return {
    'no-restricted-imports': [
      'error',
      {
        patterns: camadas.map((camada) => ({
          group: [`**/${camada}/**`],
          message: `Esta camada não pode depender de ${camada}.`,
        })),
      },
    ],
  };
}

export default tseslint.config(
  {
    ignores: ['dist', 'coverage', 'node_modules', '.wrangler', 'test-results', 'playwright-report'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      eqeqeq: 'error',
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['src/presentation/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    files: ['{src,servidor}/domain/**/*.ts'],
    rules: proibirImportar('services', 'infrastructure', 'presentation'),
  },
  {
    files: ['{src,servidor}/services/**/*.ts'],
    rules: proibirImportar('infrastructure', 'presentation'),
  },
  {
    files: ['{src,servidor}/infrastructure/**/*.ts'],
    rules: proibirImportar('presentation'),
  },
  {
    files: ['{src,servidor}/presentation/**/*.{ts,tsx}'],
    rules: proibirImportar('infrastructure'),
  },
  {
    files: ['**/*.js'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    files: ['src/infrastructure/trabalhador.js'],
    languageOptions: {
      globals: Object.fromEntries(
        [
          'self',
          'caches',
          'fetch',
          'URL',
          'Request',
          'AbortController',
          'setTimeout',
          'clearTimeout',
          'ARQUIVOS',
          'VERSAO',
        ].map((nome) => [nome, 'readonly']),
      ),
    },
  },
);
