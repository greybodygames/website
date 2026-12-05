// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

'use client';

import { AccessAwareDocsLayout, AccessAwareHomeLayout, type AccessAwareDocsLayoutProps } from '@sayakm/fumadocs-shared';
import { resolveLinkItems, type BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { LogOut } from 'lucide-react';
import { useCallback, type ReactNode } from 'react';

function SameTabLogoutIcon() {
  const setIconRef = useCallback((icon: SVGSVGElement | null) => {
    const link = icon?.closest('a');
    if (link) {
      link.target = '_self';
    }
  }, []);

  return <LogOut ref={setIconRef} />;
}

type AccessLayoutProps<Options extends BaseLayoutProps = BaseLayoutProps> = {
  children: ReactNode;
  docsUrl: string;
  options: Options;
};

function useAccessLayoutProps(docsUrl: string, options: BaseLayoutProps) {
  const getLogoutUrl = useCallback(
    async (signal: AbortSignal) => {
      const response = await fetch(`${new URL(docsUrl).pathname}/.access-check`, {
        cache: 'no-store',
        credentials: 'same-origin',
        signal,
      });
      if (response.status !== 204) {
        return;
      }

      const logoutUrl = new URL('https://auth.greybodygames.com/oauth2/sign_out');
      logoutUrl.searchParams.set('rd', docsUrl);
      return logoutUrl.href;
    },
    [docsUrl],
  );

  function getLayoutProps(logoutUrl: string | undefined): BaseLayoutProps {
    if (!logoutUrl) {
      return options;
    }
    return {
      ...options,
      githubUrl: undefined,
      links: [
        ...resolveLinkItems(options),
        {
          type: 'icon',
          label: 'Log out',
          text: 'Log out',
          url: logoutUrl,
          icon: <SameTabLogoutIcon />,
          external: true,
        },
      ],
    };
  }

  return { getLogoutUrl, getLayoutProps };
}

export function AndromedaDocsHomeLayout({ children, docsUrl, options }: AccessLayoutProps) {
  const access = useAccessLayoutProps(docsUrl, options);
  return <AccessAwareHomeLayout {...access}>{children}</AccessAwareHomeLayout>;
}

export function AndromedaDocsLayout({
  children,
  docsUrl,
  options,
  tree,
}: AccessLayoutProps<ReturnType<AccessAwareDocsLayoutProps['getLayoutProps']>> &
  Pick<AccessAwareDocsLayoutProps, 'tree'>) {
  const access = useAccessLayoutProps(docsUrl, options);
  return (
    <AccessAwareDocsLayout tree={tree} {...access}>
      {children}
    </AccessAwareDocsLayout>
  );
}
