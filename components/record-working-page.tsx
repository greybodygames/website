'use client';

import { useEffect } from 'react';
import { recordWorkingPage, subscribeToPageHistory } from '@/lib/page-history';
import type { SiteId } from '@/lib/profiles';

export function RecordWorkingPage({ site, pathname }: { site: SiteId; pathname: string }) {
  useEffect(() => {
    function recordPage() {
      recordWorkingPage(site, pathname);
    }

    recordPage();
    return subscribeToPageHistory(recordPage);
  }, [site, pathname]);

  return null;
}
