// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import { Children, cloneElement, Fragment, isValidElement, type ReactNode } from 'react';
import type { CodeBlockProps } from 'fumadocs-ui/components/codeblock';
import { getSiteProfile } from '@/lib/profiles';

interface SourceSnippetProps {
  path: string;
  start?: number;
  end?: number;
  children: ReactNode;
}

function withCodeBlockTitle(children: ReactNode, title: ReactNode): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<CodeBlockProps>(child)) {
      return child;
    }
    // MDX wraps block content in Fragments; preserve the fence's generated icon and highlighting props.
    if (child.type === Fragment) {
      return cloneElement(child, { children: withCodeBlockTitle(child.props.children, title) });
    }
    return cloneElement(child, { title });
  });
}

/** Keeps an excerpt and its source location together without interrupting the walkthrough. */
export function SourceSnippet({ path, start, end, children }: SourceSnippetProps) {
  const { gitConfig } = getSiteProfile('andromeda-docs');
  if (!gitConfig) {
    throw new Error('The Andromeda Docs profile requires Git configuration for source snippets.');
  }

  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  const lines = start ? `#L${start}${end && end !== start ? `-L${end}` : ''}` : '';
  const location = start ? `:${start}${end && end !== start ? `–${end}` : ''}` : '';
  const title = (
    <a
      className="source-snippet-caption hover:text-fd-foreground hover:underline"
      href={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/${encodedPath}${lines}`}
      target="_blank"
      rel="noopener noreferrer"
      title={`${path}${location}`}
      aria-label={`Open ${path}${location} on GitHub`}
    >
      {path}
      {location}
    </a>
  );

  return <div className="source-snippet my-6">{withCodeBlockTitle(children, title)}</div>;
}
