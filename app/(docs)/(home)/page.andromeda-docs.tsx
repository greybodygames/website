// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import { HomeHero } from '@/components/home-hero/home-hero';
import { RecordWorkingPage } from '@/components/record-working-page';
import { docsBasePath } from '@/lib/docs.shared';
import typography from '@/styles/typography.module.css';
import styles from './page.andromeda-docs.module.css';

export default function HomePage() {
  return (
    <section className={styles.home} aria-labelledby="docs-home-title">
      <RecordWorkingPage site="andromeda-docs" pathname={docsBasePath} />
      <HomeHero basePath={docsBasePath}>
        <p className={`${typography.eyebrow} ${styles.index}`}>Orbital salvage station work-sim</p>
        <h1 id="docs-home-title">Andromeda</h1>
        <p className={styles.subtitle}>Documentation</p>
        <p className={`${typography.intro} ${styles.intro}`}>
          Design notes, gameplay systems, engineering guides, and API reference for the Andromeda Unreal Engine
          prototype.
        </p>
      </HomeHero>
    </section>
  );
}
