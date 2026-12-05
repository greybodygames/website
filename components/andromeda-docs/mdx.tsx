// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { ApiGraph } from '@/components/andromeda-docs/mdx/api-graph/api-graph';
import { SourceSnippet } from '@/components/andromeda-docs/mdx/source-snippet/source-snippet';
import { Mermaid } from '@sayakm/fumadocs-shared';
import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { docsBasePath } from '@/lib/docs.shared';

function DocsApiGraph({ graphUrl }: { graphUrl: string }) {
  return <ApiGraph graphUrl={graphUrl} basePath={docsBasePath} />;
}

export function getDocsMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ApiGraph: DocsApiGraph,
    Mermaid,
    SourceSnippet,
    File,
    Files,
    Folder,
    Step,
    Steps,
    ...components,
  } satisfies MDXComponents;
}
