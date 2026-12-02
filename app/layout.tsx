import type { Metadata } from 'next';
import { Provider } from '@/components/provider';
import { getSiteProfile } from '@/lib/profiles';
import '@/styles/global.css';

const { name, description, url, basePath, search } = getSiteProfile();

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: name, template: `%s | ${name}` },
  description,
  icons: { icon: `${basePath}/greybody_games_logo.svg` },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <Provider searchApi={search ? `${basePath}/api/search` : undefined}>{children}</Provider>
      </body>
    </html>
  );
}
