'use client';

import { useEffect, useRef, useState } from 'react';
import { FramedArrowLink } from '@/components/framed-arrow-link/framed-arrow-link';
import { SiteBrandLink } from '@/components/site-brand-link/site-brand-link';
import { LandingIdentity } from '@/components/landing/landing-identity/landing-identity';
import motion from '@/styles/link-motion.module.css';
import styles from './docs-access.module.css';

const isDevelopment = process.env.NODE_ENV === 'development';
const signInSequence = [1, 2, 3, 5, 7]; // N, first D, R, M, second D
const signInWindowMs = 3_000;

type DocsAccess = 'pending' | 'granted' | 'sign-in';

export function AndromedaIdentity({
  greyBodyGamesUrl,
  docsUrl,
  docsPath,
}: {
  greyBodyGamesUrl: string;
  docsUrl: string;
  docsPath: string;
}) {
  const [access, setAccess] = useState<DocsAccess>(isDevelopment ? 'granted' : 'pending');
  const sequence = useRef({ position: 0, startedAt: 0 });

  useEffect(() => {
    if (isDevelopment) {
      return;
    }

    let activeRequest: AbortController | undefined;

    async function checkDocsAccess() {
      activeRequest?.abort();
      const request = new AbortController();
      activeRequest = request;

      let nextAccess: DocsAccess = 'pending';
      try {
        const response = await fetch(`${docsPath}/.access-check`, {
          method: 'HEAD',
          cache: 'no-store',
          credentials: 'same-origin',
          redirect: 'manual',
          signal: request.signal,
        });

        if (response.status === 204) {
          nextAccess = 'granted';
        }
        if (response.status === 401) {
          nextAccess = 'sign-in';
        }
      } catch {
        // An inconclusive check keeps the link and sign-in sequence disabled.
      }

      if (!request.signal.aborted) {
        if (nextAccess !== 'sign-in') {
          sequence.current.position = 0;
        }
        setAccess(nextAccess);
      }
    }

    void checkDocsAccess();
    window.addEventListener('pageshow', checkDocsAccess);
    window.addEventListener('focus', checkDocsAccess);

    return () => {
      activeRequest?.abort();
      window.removeEventListener('pageshow', checkDocsAccess);
      window.removeEventListener('focus', checkDocsAccess);
    };
  }, [docsPath]);

  function handleTitleLetter(index: number, now: number) {
    if (access !== 'sign-in') {
      return;
    }

    const state = sequence.current;
    if (now - state.startedAt >= signInWindowMs || index !== signInSequence[state.position]) {
      state.position = 0;
    }
    if (index !== signInSequence[state.position]) {
      return;
    }

    if (state.position === 0) {
      state.startedAt = now;
    }
    state.position++;
    if (state.position === signInSequence.length) {
      state.position = 0;
      const signInUrl = new URL('https://auth.greybodygames.com/oauth2/sign_in');
      signInUrl.searchParams.set('rd', new URL('/', window.location.href).toString());
      window.location.assign(signInUrl.toString());
    }
  }

  return (
    <>
      <div className={styles.links}>
        <SiteBrandLink className={styles.greyBodyGamesLink} site="greybodygames" href={greyBodyGamesUrl} />

        <FramedArrowLink native className={styles.docsLink} href={docsUrl} data-docs-link hidden={access !== 'granted'}>
          <span className={motion.slantedLabel}>Documentation</span>
        </FramedArrowLink>
      </div>

      <LandingIdentity
        className={styles.identity}
        title="Andromeda"
        orbit={
          <div className={styles.orbit} data-identity-anchor aria-hidden="true">
            <canvas data-orbit-canvas />
          </div>
        }
      >
        <span className={styles.plane} data-wordmark-plane aria-hidden="true">
          <span
            className={styles.wordmark}
            data-title-sequence
            data-sign-in-active={access === 'sign-in' ? '' : undefined}
          >
            {Array.from('ANDROMEDA', (letter, index) => {
              return (
                <span
                  key={`${letter}-${index}`}
                  data-title-letter
                  onClick={(event) => {
                    return handleTitleLetter(index, event.timeStamp);
                  }}
                >
                  {letter}
                </span>
              );
            })}
          </span>
          <span className={styles.subtitle}>Working Title</span>
        </span>
      </LandingIdentity>
    </>
  );
}
