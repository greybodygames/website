import { remarkMdxMermaid } from 'fumadocs-core/mdx-plugins';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

interface MdxNode {
  type: string;
  name?: string | null;
  children?: MdxNode[];
}

function remarkUnwrapMdxParagraphs() {
  function unwrap(node: MdxNode) {
    const children = node.children;
    if (!children) {
      return;
    }

    // MDX can auto-wrap multiline text inside an explicit paragraph.
    if (node.type === 'mdxJsxFlowElement' && node.name === 'p' && children.length === 1) {
      const [child] = children;
      if (child.type === 'paragraph') {
        node.children = child.children;
      }
    }

    node.children?.forEach(unwrap);
  }

  return unwrap;
}

export function createAndromedaDocsCollection(dir: string) {
  return defineDocs({
    dir,
    docs: {
      files: ['**/*.{md,mdx}', '!public/**'],
      schema: pageSchema,
      postprocess: { includeProcessedMarkdown: true },
    },
    meta: { files: ['**/meta.json', '!public/**'], schema: metaSchema },
  });
}

export const andromedaDocsConfig = defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkMath, remarkMdxMermaid, remarkUnwrapMdxParagraphs],
    rehypePlugins: (plugins) => {
      return [rehypeKatex, ...plugins];
    },
  },
});
