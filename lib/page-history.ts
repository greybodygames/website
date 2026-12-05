import type { SiteId } from '@/lib/profiles';

type PageHistoryState = { greybodyPage?: { site: SiteId; pathname: string } };

export function subscribeToPageHistory(onChange: () => void) {
  const navigation = window.navigation;
  navigation?.addEventListener('currententrychange', onChange);
  window.addEventListener('pageshow', onChange);

  return () => {
    navigation?.removeEventListener('currententrychange', onChange);
    window.removeEventListener('pageshow', onChange);
  };
}

export function recordWorkingPage(site: SiteId, expectedPathname: string) {
  const navigation = window.navigation;
  const entry = navigation?.currentEntry;
  if (!entry?.url) {
    return;
  }

  const { pathname } = new URL(entry.url);
  const expected = new URL(expectedPathname, window.location.origin).pathname;
  // The previous page can still be mounted as the router updates the URL.
  if (pathname.replace(/\/$/, '') !== expected.replace(/\/$/, '')) {
    return;
  }

  const state = entry.getState() as PageHistoryState | undefined;
  const page = state?.greybodyPage;
  if (page?.site === site && page?.pathname === pathname) {
    return;
  }
  navigation.updateCurrentEntry({ state: { ...state, greybodyPage: { site, pathname } } });
}

export function forgetWorkingPage() {
  const navigation = window.navigation;
  const state = navigation?.currentEntry?.getState() as PageHistoryState | undefined;
  if (state?.greybodyPage) {
    // Entry state survives reloads, including when a formerly valid URL now returns a 404.
    navigation.updateCurrentEntry({ state: { ...state, greybodyPage: undefined } });
  }
}

export function previousWorkingPageKey(site: SiteId) {
  const navigation = window.navigation;
  const current = navigation?.currentEntry;
  if (!navigation?.canGoBack || !current?.url) {
    return null;
  }

  const previous = navigation.entries()[current.index - 1];
  if (!previous?.url) {
    return null;
  }

  const { pathname } = new URL(previous.url);
  const state = previous.getState() as PageHistoryState | undefined;
  const page = state?.greybodyPage;
  if (!page || page.site !== site || page.pathname !== pathname) {
    return null;
  }

  return pathname === new URL(current.url).pathname ? null : previous.key;
}
