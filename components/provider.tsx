'use client';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { lazy, type ReactNode } from 'react';

const SearchDialog = lazy(() => {
  return import('@/components/search');
});

export function Provider({ children, searchApi }: { children: ReactNode; searchApi?: string }) {
  return (
    <RootProvider search={{ enabled: searchApi !== undefined, SearchDialog, options: { api: searchApi } }}>
      {children}
    </RootProvider>
  );
}
