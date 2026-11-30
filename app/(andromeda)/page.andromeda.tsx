import type { Viewport } from 'next';
import Link from 'next/link';
import { AndromedaIdentity } from '@/components/landing/docs-access';
import { LandingFooter } from '@/components/landing/landing-footer';
import { LandingShell } from '@/components/landing/landing-shell';
import { getSiteProfile } from '@/lib/profiles';

export const viewport: Viewport = { themeColor: '#050505' };

export default function AndromedaPage() {
  const dev = process.env.NODE_ENV === 'development';
  const andromedaUrl = dev ? '/' : new URL('/', getSiteProfile().url).href;
  const greyBodyGamesUrl = new URL('/', getSiteProfile('greybodygames').url).href;
  const { url: docsOrigin, basePath: docsPath } = getSiteProfile('andromeda-docs');
  const docsUrl = dev ? new URL(docsPath, docsOrigin).href : docsPath;

  return (
    <LandingShell variant="andromeda">
      <AndromedaIdentity greyBodyGamesUrl={greyBodyGamesUrl} docsUrl={docsUrl} docsPath={docsPath} />

      <div className="poster-content">
        <aside className="annotation self-end max-[980px]:self-start" aria-labelledby="work-label">
          <span className="annotation-index" data-connector-anchor="work">
            01
          </span>
          <div className="min-w-0">
            <p
              className="annotation-heading after:w-[min(20vw,17rem)] after:bg-[linear-gradient(90deg,rgba(255,255,255,0.48),rgba(255,255,255,0.08))] max-[980px]:after:w-full"
              id="work-label"
            >
              The Game
            </p>
            <Link
              className="flex flex-col items-start gap-[0.42rem] hover:text-white focus-visible:text-white focus-visible:outline-none"
              href={andromedaUrl}
            >
              <span className="annotation-copy block text-justify">A Space Salvage Management Sim</span>
            </Link>
          </div>
        </aside>

        <aside
          className="annotation mt-auto self-start max-[980px]:mt-0 max-[980px]:ml-auto max-[620px]:ml-0"
          aria-labelledby="about-title"
        >
          <div className="min-w-0">
            <p
              className="annotation-heading text-right after:ml-auto after:w-full after:bg-[linear-gradient(90deg,rgba(255,255,255,0.08),rgba(255,255,255,0.48))]"
              id="about-title"
            >
              Current Status
            </p>
            <div className="flex flex-col items-end gap-[0.42rem]">
              <span className="annotation-title static-title text-right">In Development</span>
              <span className="annotation-copy block text-justify max-[620px]:[text-align-last:right]">
                Andromeda is in early development, at blockouts and with core systems taking shape.
              </span>
            </div>
          </div>
          <span className="annotation-index" data-connector-anchor="about">
            02
          </span>
        </aside>

        <LandingFooter />
      </div>
    </LandingShell>
  );
}
