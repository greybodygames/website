// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import { HomeVisual } from '@/components/home-visual';
import { SiteNavigation } from '@/components/site-navigation';
import { docsBasePath } from '@/lib/docs.shared';

const entryPoints = [
  { index: '01', label: 'Design overview', href: '/project/design-overview' },
  { index: '02', label: 'Vertical slice', href: '/project/vertical-slice' },
  { index: '03', label: 'Engineering overview', href: '/project/engineering-overview' },
];

export default function HomePage() {
  return (
    <div className="andromeda-docs-home">
      <section className="andromeda-docs-home__hero hero-background" aria-labelledby="docs-home-title">
        <HomeVisual
          basePath={docsBasePath}
          className="andromeda-docs-home__visual"
          planetClassName="andromeda-docs-home__planetary-system"
        />
        <div className="andromeda-docs-home__hero-content">
          <p className="home-eyebrow home-masthead">
            <span className="home-masthead-marker" aria-hidden="true" />
            <span>GreyBody Games / Project documentation</span>
          </p>
          <div className="andromeda-docs-home__title-group">
            <p className="home-eyebrow andromeda-docs-home__index">Orbital salvage station work-sim</p>
            <h1 id="docs-home-title">Andromeda</h1>
            <p className="andromeda-docs-home__subtitle">Documentation</p>
            <p className="home-intro andromeda-docs-home__intro">
              Design notes, gameplay systems, engineering guides, and API reference for the Andromeda Unreal Engine
              prototype.
            </p>
          </div>
          <SiteNavigation
            className="andromeda-docs-home__navigation"
            label="Explore the project"
            links={entryPoints}
            showHeading
          />
        </div>
      </section>
    </div>
  );
}
