import type { Viewport } from 'next';
import { AndromedaIdentity } from '@/components/landing/docs-access/docs-access';
import { LandingPosterContent } from '@/components/landing/landing-poster-content/landing-poster-content';
import { LandingShell } from '@/components/landing/landing-shell/landing-shell';
import { RecordWorkingPage } from '@/components/record-working-page';
import { docsBasePath, docsUrl } from '@/lib/docs.shared';
import { getSiteProfile } from '@/lib/profiles';

export const viewport: Viewport = { themeColor: '#050505' };

export default function AndromedaPage() {
  const dev = process.env.NODE_ENV === 'development';
  const andromedaUrl = dev ? '/' : new URL('/', getSiteProfile().url).href;
  const greyBodyGamesUrl = new URL('/', getSiteProfile('greybodygames').url).href;

  return (
    <LandingShell variant="andromeda">
      <RecordWorkingPage site="andromeda" pathname="/" />
      <AndromedaIdentity
        greyBodyGamesUrl={greyBodyGamesUrl}
        docsUrl={dev ? docsUrl : docsBasePath}
        docsPath={docsBasePath}
      />
      <LandingPosterContent
        work={{
          heading: 'The Game',
          href: andromedaUrl,
          description: 'A Space Salvage Management Sim',
        }}
        about={{
          heading: 'Current Status',
          title: 'In Development',
          description: 'Andromeda is in early development, at blockouts and with core systems taking shape.',
        }}
      />
    </LandingShell>
  );
}
