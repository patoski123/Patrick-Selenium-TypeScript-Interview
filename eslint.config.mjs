// eslint.config.mjs
import path from 'node:path';

import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';

const tsconfigRootDir = path.dirname(
    new URL('./tsconfig.json', import.meta.url).pathname
);

export default tseslint.config(
    // Base JS rules
    eslint.configs.recommended,

    // TypeScript recommended rules with type-checking
    ...tseslint.configs.recommendedTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,

    // Disable rules that conflict with Prettier
    prettier,

    // Ignore patterns
    {
        ignores: [
            'dist/**',
            'reports/**',
            'node_modules/**',
            'coverage/**',
            '*.config.{js,mjs,cjs}',
            'cucumber.js'
        ]
    },

    // ⭐ NEW: JavaScript config files - NO type-checking
    {
        files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
        languageOptions: {
            sourceType: 'module',
            ecmaVersion: 2022
        },
        rules: {
            'no-console': 'off',
            // Disable all TypeScript-specific rules for JS files
            '@typescript-eslint/await-thenable': 'off',
            '@typescript-eslint/no-floating-promises': 'off',
            '@typescript-eslint/no-misused-promises': 'off',
            '@typescript-eslint/require-await': 'off',
            '@typescript-eslint/no-unsafe-assignment': 'off',
            '@typescript-eslint/no-unsafe-member-access': 'off',
            '@typescript-eslint/no-unsafe-call': 'off',
            '@typescript-eslint/no-unsafe-return': 'off'
        }
    },

    // TypeScript files configuration (main rules)
    {
        files: ['**/*.ts'],
        languageOptions: {
            parserOptions: {
                project: './tsconfig.json',
                tsconfigRootDir
            }
        },
        plugins: {
            import: importPlugin
        },
        rules: {
            // ===========================
            // Import ordering / hygiene
            // ===========================
            'import/order': [
                'warn',
                {
                    groups: [
                        'builtin',   // fs, path, etc.
                        'external',  // node_modules
                        'internal',  // your internal aliases
                        'parent',    // ../
                        'sibling',   // ./
                        'index',
                        'object',
                        'type'
                    ],
                    'newlines-between': 'always',
                    alphabetize: {
                        order: 'asc',
                        caseInsensitive: true
                    }
                }
            ],
            'import/newline-after-import': 'warn',
            'import/no-duplicates': 'warn',

            // Turn off base rule and use TypeScript version
            'no-unused-vars': 'off',
            '@typescript-eslint/no-unused-vars': [
                'warn',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_'
                }
            ],

            // Console logs (useful for debugging tests)
            'no-console': 'warn',

            // TypeScript-specific rules for test automation
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/explicit-function-return-type': 'off',
            '@typescript-eslint/no-non-null-assertion': 'warn',
            '@typescript-eslint/no-floating-promises': 'error',
            '@typescript-eslint/await-thenable': 'error',
            '@typescript-eslint/no-misused-promises': 'error',

            // Code quality
            '@typescript-eslint/consistent-type-imports': [
                'warn',
                { prefer: 'type-imports' }
            ],
            '@typescript-eslint/naming-convention': [
                'warn',
                {
                    selector: 'variable',
                    format: ['camelCase', 'UPPER_CASE', 'PascalCase']
                },
                {
                    selector: 'function',
                    format: ['camelCase', 'PascalCase']
                },
                {
                    selector: 'typeLike',
                    format: ['PascalCase']
                }
            ],

            // Best practices for async code (critical for Selenium)
            'require-await': 'off',
            '@typescript-eslint/require-await': 'warn',
            '@typescript-eslint/promise-function-async': 'warn'
        }
    },

    // Step definitions and test files - more relaxed rules
    {
        files: ['**/step-definitions/**/*.ts', '**/*.spec.ts', '**/*.test.ts'],
        rules: {
            '@typescript-eslint/no-explicit-any': 'off',
            'no-console': 'off',
            '@typescript-eslint/no-unused-expressions': 'off'
        }
    }
);
