// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import Link from 'next/link';
import { HomeVisual } from '@/components/home-visual';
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
          <p className="andromeda-docs-home__eyebrow">
            <span className="andromeda-docs-home__marker" aria-hidden="true" />
            <span>GreyBody Games / Project documentation</span>
          </p>
          <div className="andromeda-docs-home__title-group">
            <p className="andromeda-docs-home__index">Orbital salvage station work-sim</p>
            <h1 id="docs-home-title">Andromeda</h1>
            <p className="andromeda-docs-home__subtitle">Documentation</p>
            <p className="andromeda-docs-home__intro">
              Design notes, gameplay systems, engineering guides, and API reference for the Andromeda Unreal Engine
              prototype.
            </p>
          </div>
          <nav className="andromeda-docs-home__navigation" aria-label="Explore the project">
            <h2>Explore the project</h2>
            <div className="andromeda-docs-home__links">
              {entryPoints.map((entry) => {
                return (
                  <Link className="andromeda-docs-home__link" href={entry.href} key={entry.index}>
                    <span className="andromeda-docs-home__link-index">{entry.index}</span>
                    <span className="andromeda-docs-home__link-title">{entry.label}</span>
                    <span className="andromeda-docs-home__link-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </section>
    </div>
  );
}
