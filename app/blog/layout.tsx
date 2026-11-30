import { HomeLayout } from 'fumadocs-ui/layouts/home';
import type { ReactNode } from 'react';
import { baseOptions } from '@/lib/layout.shared';
import { blogRoute } from '@/lib/shared';

export default function Layout({ children }: { children: ReactNode }) {
  return <HomeLayout {...baseOptions('GreyBody Games Blog', blogRoute)}>{children}</HomeLayout>;
}
