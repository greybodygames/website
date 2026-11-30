import { remarkMdxMermaid } from 'fumadocs-core/mdx-plugins';
import { defineConfig } from 'fumadocs-mdx/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

export default defineConfig({
  mdxOptions:
    process.env.SITE_PROFILE === 'andromeda'
      ? {
          remarkPlugins: [remarkMath, remarkMdxMermaid],
          rehypePlugins: (plugins) => [rehypeKatex, ...plugins],
        }
      : {},
});
