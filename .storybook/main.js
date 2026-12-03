import { fileURLToPath } from 'node:url';
import remarkGfm from 'remark-gfm';

/**
 * The docs run the real scripts in the browser. Their command-line part reads files and is
 * guarded by `process.argv[1] === <the script>`; with an empty argv and a stub for node:fs that
 * guard is false, so only the exported functions — validate, classify, apply — are used.
 */
const config = {
  stories: ['../stories/**/*.mdx'],
  addons: [
    {
      // Markdown tables in the .mdx pages need GitHub-flavoured Markdown.
      name: '@storybook/addon-docs',
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
  ],
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
  viteFinal: (vite) => ({
    ...vite,
    resolve: {
      ...vite.resolve,
      alias: { ...vite.resolve?.alias, '@': fileURLToPath(new URL('../vendor/design-system/src', import.meta.url)), 'node:fs': fileURLToPath(new URL('./node-fs.js', import.meta.url)) },
    },
    define: { ...vite.define, 'process.argv': '[]' },
  }),
};

export default config;
