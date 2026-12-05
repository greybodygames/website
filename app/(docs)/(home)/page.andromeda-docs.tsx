// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import { HomeHero } from '@/components/home-hero';
import { RecordWorkingPage } from '@/components/record-working-page';
import { docsBasePath } from '@/lib/docs.shared';

export default function HomePage() {
  return (
    <section className="andromeda-docs-home" aria-labelledby="docs-home-title">
      <RecordWorkingPage site="andromeda-docs" pathname={docsBasePath} />
      <HomeHero basePath={docsBasePath}>
        <p className="home-eyebrow andromeda-docs-home__index">Orbital salvage station work-sim</p>
        <h1 id="docs-home-title">Andromeda</h1>
        <p className="andromeda-docs-home__subtitle">Documentation</p>
        <p className="home-intro andromeda-docs-home__intro">
          Design notes, gameplay systems, engineering guides, and API reference for the Andromeda Unreal Engine
          prototype.
        </p>
      </HomeHero>
    </section>
  );
}
