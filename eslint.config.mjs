import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import stylistic from '@stylistic/eslint-plugin';
import prettier from 'eslint-config-prettier/flat';

/**
 * Prettier owns formatting (indentation, quotes, wrapping, ...). Prettier only
 * preserves blank lines, it never adds or removes them, so the vertical
 * spacing between code elements is enforced here via ESLint Stylistic.
 */
export default defineConfig([
    ...nextVitals,
    ...nextTs,
    {
        plugins: { '@stylistic': stylistic },
        rules: {
            '@stylistic/padding-line-between-statements': [
                'error',
                // Blank line after the import block and around exports.
                { blankLine: 'always', prev: 'import', next: '*' },
                { blankLine: 'any', prev: 'import', next: 'import' },
                { blankLine: 'always', prev: '*', next: 'export' },
                { blankLine: 'any', prev: 'export', next: 'export' },
                // Blank line after a group of variable declarations.
                {
                    blankLine: 'always',
                    prev: ['const', 'let', 'var'],
                    next: '*',
                },
                {
                    blankLine: 'any',
                    prev: ['const', 'let', 'var'],
                    next: ['const', 'let', 'var'],
                },
                // Blank lines around block-like statements and declarations.
                {
                    blankLine: 'always',
                    prev: '*',
                    next: [
                        'block-like',
                        'function',
                        'class',
                        'interface',
                        'type',
                    ],
                },
                {
                    blankLine: 'always',
                    prev: [
                        'block-like',
                        'function',
                        'class',
                        'interface',
                        'type',
                    ],
                    next: '*',
                },
                // Blank line before returns and other jumps.
                {
                    blankLine: 'always',
                    prev: '*',
                    next: ['return', 'throw', 'break', 'continue'],
                },
                // Keep switch cases compact.
                { blankLine: 'never', prev: 'case', next: ['case', 'default'] },
            ],
            '@stylistic/lines-between-class-members': [
                'error',
                'always',
                { exceptAfterSingleLine: true },
            ],
        },
    },
    // Must stay last: turns off every rule that conflicts with Prettier.
    prettier,
    globalIgnores([
        '.next/**',
        'out/**',
        'build/**',
        'next-env.d.ts',
        'public/maplibre/**',
    ]),
]);
